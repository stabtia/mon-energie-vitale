"""
Détecteur de WiFi Gratuit — module de scan.

Priorité : nmcli (NetworkManager) → iwlist → iw → démo.
"""
from __future__ import annotations

import re
import subprocess
from dataclasses import dataclass

# Noms de réseaux "connus" comme publics/gratuits même s'ils utilisent WPA
# (partage entre abonnés : Free, SFR, Orange, Bouygues…)
_PUBLIC_HOTSPOT_PATTERNS = [
    r"freewifi",
    r"free\s*wifi",
    r"sfr\s*wifi",
    r"orange\s*wifi",
    r"bouygtel",
    r"livebox\s*wifi",
    r"bbox\s*wifi",
    r"public\s*wifi",
    r"guest",
    r"hotspot",
    r"airport\s*wifi",
    r"train\s*wifi",
    r"mcdo\s*wifi",
    r"starbucks",
]


@dataclass
class WifiNetwork:
    ssid: str
    bssid: str
    signal: int       # 0–100 %
    security: str     # "WPA2", "WPA1 WPA2", "WEP", "--" (ouvert)
    channel: int
    in_use: bool
    demo: bool = False

    @property
    def is_open(self) -> bool:
        """Réseau sans chiffrement (aucun mot de passe requis)."""
        return self.security.strip() in ("--", "", "Aucun", "none")

    @property
    def is_public_hotspot(self) -> bool:
        """Réseau connu comme hotspot public (même s'il est chiffré)."""
        name = self.ssid.lower()
        return any(re.search(p, name) for p in _PUBLIC_HOTSPOT_PATTERNS)

    @property
    def is_free_candidate(self) -> bool:
        return self.is_open or self.is_public_hotspot

    @property
    def signal_label(self) -> str:
        if self.signal >= 75:
            return "Excellent"
        if self.signal >= 50:
            return "Bon"
        if self.signal >= 25:
            return "Faible"
        return "Très faible"


# ── Helpers ──────────────────────────────────────────────────────────────────

def _run(cmd: list[str], timeout: int = 20) -> tuple[str, str]:
    try:
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
        return r.stdout, r.stderr
    except FileNotFoundError:
        return "", f"introuvable: {cmd[0]}"
    except subprocess.TimeoutExpired:
        return "", "timeout"
    except Exception as exc:
        return "", str(exc)


# ── nmcli ────────────────────────────────────────────────────────────────────

def _parse_nmcli_terse(output: str) -> list[WifiNetwork]:
    """
    Parse nmcli --terse output.
    Format : IN-USE:BSSID:SSID:MODE:CHAN:SIGNAL:SECURITY
    Les ':' dans BSSID sont échappés en '\:'.
    """
    networks: list[WifiNetwork] = []
    for line in output.strip().splitlines():
        if not line.strip():
            continue
        # Dé-échapper les ':' dans les valeurs (ex: AA\:BB → AA:BB)
        safe = line.replace("\\:", "\x00")
        parts = [p.replace("\x00", ":") for p in safe.split(":")]
        if len(parts) < 7:
            continue
        in_use  = parts[0].strip() == "*"
        bssid   = parts[1].strip()
        ssid    = parts[2].strip() or "(SSID caché)"
        # parts[3] = MODE, ignoré ici
        channel = int(parts[4].strip()) if parts[4].strip().isdigit() else 0
        signal  = int(parts[5].strip()) if parts[5].strip().isdigit() else 0
        security = parts[6].strip() or "--"
        networks.append(WifiNetwork(
            ssid=ssid, bssid=bssid, signal=signal,
            security=security, channel=channel, in_use=in_use,
        ))
    return networks


def _scan_nmcli() -> tuple[list[WifiNetwork], str]:
    # Forcer un nouveau scan (peut échouer sans droits root — on l'ignore)
    _run(["nmcli", "dev", "wifi", "rescan"])
    stdout, stderr = _run([
        "nmcli", "--terse", "--fields",
        "IN-USE,BSSID,SSID,MODE,CHAN,SIGNAL,SECURITY",
        "dev", "wifi", "list",
    ])
    if not stdout:
        return [], stderr or "Aucun résultat nmcli"
    networks = _parse_nmcli_terse(stdout)
    return networks, ""


# ── iwlist ───────────────────────────────────────────────────────────────────

def _parse_iwlist(output: str) -> list[WifiNetwork]:
    networks: list[WifiNetwork] = []
    current: dict = {}

    def _flush():
        if current.get("bssid") or current.get("ssid"):
            networks.append(WifiNetwork(
                ssid=current.get("ssid", "(inconnu)"),
                bssid=current.get("bssid", ""),
                signal=current.get("signal", 0),
                security=current.get("security", "--"),
                channel=current.get("channel", 0),
                in_use=False,
            ))

    for line in output.splitlines():
        stripped = line.strip()
        if stripped.startswith("Cell "):
            _flush()
            current = {}
            m = re.search(r"Address:\s*([0-9A-Fa-f:]{17})", stripped)
            if m:
                current["bssid"] = m.group(1)
        elif "ESSID:" in stripped:
            m = re.search(r'ESSID:"(.*?)"', stripped)
            if m:
                current["ssid"] = m.group(1)
        elif "Channel:" in stripped:
            m = re.search(r"Channel:(\d+)", stripped)
            if m:
                current["channel"] = int(m.group(1))
        elif "Signal level=" in stripped:
            m = re.search(r"Signal level=(-?\d+)", stripped)
            if m:
                dbm = int(m.group(1))
                current["signal"] = max(0, min(100, 2 * (dbm + 100)))
        elif "Encryption key:" in stripped:
            current["security"] = "--" if "off" in stripped.lower() else "WEP/WPA"
        elif "IE: IEEE 802.11i/WPA2" in stripped:
            current["security"] = "WPA2"
        elif "IE: WPA Version" in stripped:
            current.setdefault("security", "WPA")

    _flush()
    return networks


def _scan_iwlist() -> tuple[list[WifiNetwork], str]:
    stdout_iw, _ = _run(["iwconfig"])
    interfaces = re.findall(r"^(\w+)\s+IEEE", stdout_iw, re.MULTILINE)
    if not interfaces:
        stdout_ip, _ = _run(["ip", "link"])
        interfaces = re.findall(r"\d+:\s+(wl\w+):", stdout_ip)
    if not interfaces:
        return [], "Aucune interface WiFi trouvée (iwlist)"
    stdout, stderr = _run(["iwlist", interfaces[0], "scanning"])
    if not stdout:
        return [], stderr or "Aucun résultat iwlist"
    return _parse_iwlist(stdout), ""


# ── iw ───────────────────────────────────────────────────────────────────────

def _scan_iw() -> tuple[list[WifiNetwork], str]:
    stdout_ip, _ = _run(["ip", "link"])
    interfaces = re.findall(r"\d+:\s+(wl\w+):", stdout_ip)
    if not interfaces:
        return [], "Aucune interface WiFi (iw)"
    stdout, stderr = _run(["iw", "dev", interfaces[0], "scan"])
    if not stdout:
        return [], stderr or "Aucun résultat iw"

    networks: list[WifiNetwork] = []
    current: dict = {}

    def _flush():
        if current.get("bssid"):
            networks.append(WifiNetwork(
                ssid=current.get("ssid", "(inconnu)"),
                bssid=current.get("bssid", ""),
                signal=current.get("signal", 0),
                security=current.get("security", "--"),
                channel=current.get("channel", 0),
                in_use=False,
            ))

    for line in stdout.splitlines():
        s = line.strip()
        if s.startswith("BSS "):
            _flush()
            current = {}
            m = re.match(r"BSS ([0-9a-f:]{17})", s)
            if m:
                current["bssid"] = m.group(1).upper()
            current["in_use"] = "(on wl" in s
        elif s.startswith("SSID:"):
            current["ssid"] = s[5:].strip() or "(SSID caché)"
        elif "signal:" in s:
            m = re.search(r"signal:\s*(-?\d+)", s)
            if m:
                current["signal"] = max(0, min(100, 2 * (int(m.group(1)) + 100)))
        elif "* primary channel:" in s or "DS Parameter set: channel" in s:
            m = re.search(r"channel (\d+)", s)
            if m:
                current["channel"] = int(m.group(1))
        elif "capability:" in s:
            current["security"] = "--"
        elif "RSN:" in s:
            current["security"] = "WPA2"
        elif "WPA:" in s:
            current.setdefault("security", "WPA")

    _flush()
    return networks, ""


# ── Demo ─────────────────────────────────────────────────────────────────────

def demo_networks() -> list[WifiNetwork]:
    """Réseaux fictifs pour démonstration (aucun matériel WiFi requis)."""
    return [
        WifiNetwork("FreeWifi_Secure", "AA:BB:CC:11:22:33", 82, "WPA2",  6, False, demo=True),
        WifiNetwork("Cafe_du_Coin",    "AA:BB:CC:11:22:44", 74, "--",    1, False, demo=True),
        WifiNetwork("Livebox-A1B2",    "AA:BB:CC:11:22:55", 65, "WPA2",  6, False, demo=True),
        WifiNetwork("PUBLIC_WIFI",     "AA:BB:CC:11:22:66", 58, "--",   11, False, demo=True),
        WifiNetwork("SFR_B0B3",        "AA:BB:CC:11:22:77", 50, "WPA2", 11, False, demo=True),
        WifiNetwork("McDoWiFi",        "AA:BB:CC:11:22:88", 45, "--",    6, True,  demo=True),
        WifiNetwork("Orange-56F2",     "AA:BB:CC:11:22:99", 38, "WPA2", 36, False, demo=True),
        WifiNetwork("BBOX-Guest",      "AA:BB:CC:11:22:AA", 30, "--",    1, False, demo=True),
        WifiNetwork("NETGEAR_5G",      "AA:BB:CC:11:22:BB", 22, "WPA2", 36, False, demo=True),
        WifiNetwork("AndroidAP",       "AA:BB:CC:11:22:CC", 18, "WPA2",  6, False, demo=True),
    ]


# ── Public API ────────────────────────────────────────────────────────────────

def scan_networks(demo: bool = False) -> tuple[list[WifiNetwork], str, bool]:
    """
    Scanne les réseaux WiFi à proximité.
    Retourne (networks, error_message, is_demo).
    """
    if demo:
        return demo_networks(), "", True

    for scanner in (_scan_nmcli, _scan_iwlist, _scan_iw):
        nets, err = scanner()
        if nets:
            return nets, "", False

    return demo_networks(), (
        "Aucun outil de scan WiFi disponible sur ce système "
        "(nmcli / iwlist / iw introuvables ou aucune interface WiFi active). "
        "Mode démo activé."
    ), True
