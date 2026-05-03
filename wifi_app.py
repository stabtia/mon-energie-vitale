"""
Détecteur de WiFi Gratuit — Application Streamlit.

Scanne les réseaux WiFi à proximité et identifie :
  - les réseaux ouverts (sans mot de passe)
  - les hotspots publics connus (Free, SFR, Orange…)

Fonctionne sur Linux avec nmcli, iwlist ou iw.
Un mode démo est activé automatiquement sans matériel WiFi.
"""
from __future__ import annotations

import time

import streamlit as st

from wifi_scanner import WifiNetwork, scan_networks

# ── Page config ──────────────────────────────────────────────────────────────

st.set_page_config(
    page_title="Détecteur WiFi Gratuit",
    page_icon="📶",
    layout="centered",
    initial_sidebar_state="collapsed",
)

# ── CSS ───────────────────────────────────────────────────────────────────────

st.markdown(
    """
    <style>
    .main-title {
        font-size: 1.8rem; font-weight: 700; color: #1a1a2e; margin-bottom: 0.2rem;
    }
    .sub-title {
        color: #6b7280; font-size: 0.9rem; margin-bottom: 1.5rem;
    }
    /* Carte réseau */
    .net-card {
        border: 1px solid #e5e7eb;
        border-radius: 12px;
        padding: 0.75rem 1rem;
        margin-bottom: 0.45rem;
        background: #f9fafb;
    }
    .net-card.open     { border-color: #34d399; background: #ecfdf5; }
    .net-card.hotspot  { border-color: #fbbf24; background: #fffbeb; }
    .net-card.active   { border-color: #60a5fa; background: #eff6ff; }
    /* Badges */
    .badge {
        display: inline-block;
        padding: 1px 8px; border-radius: 8px;
        font-size: 0.72rem; font-weight: 700;
        margin-left: 5px;
    }
    .b-open    { background:#d1fae5; color:#065f46; }
    .b-hotspot { background:#fef3c7; color:#92400e; }
    .b-secured { background:#fee2e2; color:#991b1b; }
    .b-active  { background:#dbeafe; color:#1e40af; }
    .b-demo    { background:#f3e8ff; color:#6b21a8; }
    /* Barre de signal */
    .sig-bar-wrap { display:inline-flex; gap:2px; align-items:flex-end; }
    .sig-bar { width:5px; border-radius:2px; background:#d1d5db; }
    .sig-bar.on { background:#10b981; }
    /* Bouton pleine largeur */
    .stButton > button, .stFormSubmitButton > button {
        width: 100%; padding: 0.65rem 1rem; font-size: 1rem;
    }
    </style>
    """,
    unsafe_allow_html=True,
)


# ── Helpers UI ────────────────────────────────────────────────────────────────

def _signal_bars_html(pct: int) -> str:
    """4 barres verticales colorées selon le pourcentage de signal."""
    thresholds = [25, 50, 75, 100]
    heights    = [8, 12, 16, 20]
    bars = "".join(
        f'<div class="sig-bar{"  on" if pct >= t else ""}" style="height:{h}px"></div>'
        for t, h in zip(thresholds, heights)
    )
    return f'<div class="sig-bar-wrap">{bars}</div>'


def _render_card(net: WifiNetwork) -> None:
    """Affiche une carte réseau."""
    if net.in_use:
        css_class = "active"
    elif net.is_open:
        css_class = "open"
    elif net.is_public_hotspot:
        css_class = "hotspot"
    else:
        css_class = ""

    # Badges
    badges = ""
    if net.in_use:
        badges += '<span class="badge b-active">✓ Connecté</span>'
    if net.is_open:
        badges += '<span class="badge b-open">🆓 Gratuit</span>'
    elif net.is_public_hotspot:
        badges += '<span class="badge b-hotspot">🌐 Hotspot public</span>'
    else:
        badges += f'<span class="badge b-secured">🔒 {net.security}</span>'
    if net.demo:
        badges += '<span class="badge b-demo">démo</span>'

    bars = _signal_bars_html(net.signal)

    st.markdown(
        f"""
        <div class="net-card {css_class}">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <strong style="font-size:0.95rem">{net.ssid}</strong>
              {badges}
            </div>
            <div style="display:flex;align-items:center;gap:6px;color:#6b7280;font-size:0.8rem;">
              {bars}&nbsp;{net.signal}%
            </div>
          </div>
          <div style="color:#9ca3af;font-size:0.72rem;margin-top:0.25rem;">
            {net.bssid or "—"} &nbsp;·&nbsp; Canal {net.channel} &nbsp;·&nbsp; {net.signal_label}
          </div>
        </div>
        """,
        unsafe_allow_html=True,
    )


# ── En-tête ───────────────────────────────────────────────────────────────────

st.markdown('<div class="main-title">📶 Détecteur WiFi Gratuit</div>', unsafe_allow_html=True)
st.markdown(
    '<div class="sub-title">'
    "Repère les réseaux WiFi ouverts (sans mot de passe) et les hotspots publics à proximité."
    "</div>",
    unsafe_allow_html=True,
)

# ── Contrôles ─────────────────────────────────────────────────────────────────

col_btn, col_demo, col_sort = st.columns([3, 1, 2])

with col_btn:
    scan_clicked = st.button("🔍 Scanner les réseaux WiFi", type="primary")

with col_demo:
    demo_mode = st.toggle("Démo", value=False, help="Utiliser des données fictives")

with col_sort:
    sort_by = st.selectbox(
        "Trier par",
        ["Gratuit d'abord", "Signal ↓", "Nom A→Z"],
        label_visibility="collapsed",
    )

# ── Scan ──────────────────────────────────────────────────────────────────────

if scan_clicked:
    with st.spinner("Scan en cours… (peut prendre quelques secondes)"):
        nets, err, is_demo = scan_networks(demo=demo_mode)
    st.session_state.update(
        networks=nets, scan_error=err, is_demo=is_demo,
        scan_time=time.strftime("%H:%M:%S"),
    )

# ── Résultats ─────────────────────────────────────────────────────────────────

if "networks" in st.session_state:
    networks: list[WifiNetwork] = st.session_state["networks"]
    error: str    = st.session_state.get("scan_error", "")
    is_demo: bool = st.session_state.get("is_demo", False)
    scan_time: str = st.session_state.get("scan_time", "")

    if error:
        st.warning(f"⚠️ {error}")

    if not networks:
        st.info(
            "Aucun réseau détecté. Vérifiez que votre interface WiFi est activée.\n\n"
            "**Outils requis :** `nmcli` (NetworkManager), `iwlist` ou `iw`"
        )
    else:
        # Tri
        if sort_by == "Signal ↓":
            networks = sorted(networks, key=lambda n: n.signal, reverse=True)
        elif sort_by == "Nom A→Z":
            networks = sorted(networks, key=lambda n: n.ssid.lower())
        else:  # Gratuit d'abord
            networks = sorted(
                networks,
                key=lambda n: (0 if n.is_open else 1 if n.is_public_hotspot else 2, -n.signal),
            )

        open_count   = sum(1 for n in networks if n.is_open)
        hotspot_count = sum(1 for n in networks if not n.is_open and n.is_public_hotspot)

        # Métriques
        c1, c2, c3, c4 = st.columns(4)
        c1.metric("Réseaux", len(networks))
        c2.metric("🆓 Ouverts", open_count)
        c3.metric("🌐 Hotspots", hotspot_count)
        c4.metric("🔒 Sécurisés", len(networks) - open_count - hotspot_count)

        if scan_time:
            label = "🎭 Mode démo — " if is_demo else ""
            st.caption(f"{label}Dernier scan : {scan_time}")

        st.divider()

        # Section réseaux gratuits
        free_nets = [n for n in networks if n.is_free_candidate]
        if free_nets:
            st.markdown("### 🆓 Réseaux gratuits / publics")
            for net in free_nets:
                _render_card(net)
        else:
            st.info("Aucun réseau gratuit ou public détecté à proximité.")

        # Section réseaux sécurisés
        secured = [n for n in networks if not n.is_free_candidate]
        if secured:
            st.divider()
            with st.expander(f"🔒 Réseaux sécurisés ({len(secured)})", expanded=False):
                for net in secured:
                    _render_card(net)

        # Légende
        st.divider()
        st.markdown(
            """
            **Légende :**
            &nbsp; 🆓 Ouvert — aucun mot de passe requis
            &nbsp;·&nbsp; 🌐 Hotspot public connu (Free, SFR, Orange…)
            &nbsp;·&nbsp; 🔒 Réseau protégé (WPA/WPA2)

            > ⚠️ Les réseaux ouverts ne chiffrent pas les données : évitez les transactions
            > sensibles (banque, mots de passe) sans VPN.
            """,
        )

else:
    # État initial
    st.info(
        "Cliquez sur **🔍 Scanner les réseaux WiFi** pour démarrer.\n\n"
        "L'application utilise `nmcli`, `iwlist` ou `iw` pour lister "
        "les réseaux à portée et identifier ceux qui sont gratuits."
    )
    st.markdown(
        """
        **Prérequis (Linux) :**
        - NetworkManager : `sudo apt install network-manager`
        - Ou wireless-tools : `sudo apt install wireless-tools`
        - Une interface WiFi active
        """
    )
