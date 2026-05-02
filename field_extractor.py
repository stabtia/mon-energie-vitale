"""
Extraction de champs depuis le texte brut OCR.

Stratégie :
1. Regex déterministes pour email, téléphone, site web.
2. Heuristiques ligne par ligne pour nom/prénom, société, fonction, adresse.
"""

from __future__ import annotations

import re
from typing import Dict

# ---------------------------------------------------------------------------
# Patterns regex
# ---------------------------------------------------------------------------

_EMAIL_RE = re.compile(
    r"\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}\b"
)

# Numéros français (+33, 0X XX XX XX XX) et formats internationaux courants
_PHONE_PATTERNS = [
    re.compile(r"\+33[\s.\-]?(?:\(0\)[\s.\-]?)?[1-9](?:[\s.\-]?\d{2}){4}"),
    re.compile(r"0[1-9](?:[\s.\-]?\d{2}){4}"),
    re.compile(r"\+\d{1,3}[\s.\-]?\(?\d{1,4}\)?[\s.\-]?\d{3,4}[\s.\-]?\d{3,4}(?:[\s.\-]?\d{2,4})?"),
]

_WEBSITE_WITH_WWW = re.compile(
    r"(?:https?://)?(?:www\.)[A-Za-z0-9\-]+\.[A-Za-z]{2,}(?:\.[A-Za-z]{2,})?(?:/\S*)?"
)

_WEBSITE_DOMAIN = re.compile(
    r"\b[A-Za-z0-9\-]+\.(?:com|fr|net|org|io|co\.uk|be|ch|ca|eu|app|tech|digital)\b"
)

# Ligne de type "Prénom Nom" : 2 mots ou plus, chacun capitalisé, pas de chiffre
_NAME_RE = re.compile(
    r"^[A-ZÀ-Ÿ][a-zà-ÿ\-']+(?:\s+[A-ZÀ-Ÿ][a-zà-ÿ\-']+)+$"
)

_POSTAL_CODE_RE = re.compile(r"\b\d{5}\b")

# ---------------------------------------------------------------------------
# Mots-clés de détection
# ---------------------------------------------------------------------------

_JOB_KEYWORDS = {
    "directeur", "directrice", "director", "manager", "président", "présidente",
    "gérant", "gérante", "consultant", "consultante", "ingénieur", "ingénieure",
    "développeur", "développeuse", "chef", "responsable", "associate", "partner",
    "associé", "associée", "architect", "architecte", "designer", "analyst",
    "analyste", "officer", "ceo", "cto", "cfo", "coo", "cmo", "vp",
    "founder", "fondateur", "fondatrice", "co-founder", "chargé", "chargée",
    "attaché", "attachée", "commercial", "commerciale", "technicien", "technicienne",
    "expert", "experte", "spécialiste", "coordinateur", "coordinatrice",
    "supervisor", "superviseur", "lead", "head", "vice", "président",
}

_COMPANY_KEYWORDS = {
    "sarl", "sas", " sa", "eurl", "sci", "inc", "ltd", "llc", "gmbh", "spa",
    "group", "groupe", "solutions", "services", "technologies", "technologie",
    "studio", "cabinet", "agence", "agency", "conseil", "consulting", "partners",
    "associés", "associates", "entreprise", "company", "corp", "corporation",
    "holding", "international", "finance", "immobilier", "construction",
}

_ADDRESS_KEYWORDS = {
    "rue", "avenue", "boulevard", "allée", "impasse", "place", "chemin",
    "route", "voie", "bp ", "cedex", "street", "road", "ave.", " st.",
    "lieu-dit", "lotissement", "résidence", "bâtiment", "bat.", "étage",
    "appt", "appartement", "zone", "parc", "bâtiment",
}


# ---------------------------------------------------------------------------
# Fonctions d'extraction unitaires
# ---------------------------------------------------------------------------

def extract_email(text: str) -> str:
    matches = _EMAIL_RE.findall(text)
    return matches[0].lower() if matches else ""


def extract_phone(text: str) -> str:
    for pattern in _PHONE_PATTERNS:
        for match in pattern.finditer(text):
            raw = match.group()
            digits = re.sub(r"\D", "", raw)
            if len(digits) >= 8:
                return raw.strip()
    return ""


def extract_website(text: str, email: str = "") -> str:
    # Priorité aux URL complètes avec www
    for match in _WEBSITE_WITH_WWW.finditer(text):
        candidate = match.group().strip()
        # Exclure si c'est dans un email
        if email and email.split("@")[-1] in candidate:
            continue
        return candidate

    # Fallback : domaine seul
    email_domain = email.split("@")[-1] if "@" in email else ""
    for match in _WEBSITE_DOMAIN.finditer(text):
        candidate = match.group().strip()
        if candidate == email_domain:
            continue
        # Exclure les extensions d'email courantes utilisées seules
        if re.match(r"^[A-Za-z0-9.\-]+\.(com|fr|net|org)$", candidate) and candidate == email_domain:
            continue
        return candidate

    return ""


# ---------------------------------------------------------------------------
# Extraction globale
# ---------------------------------------------------------------------------

def extract_fields(text: str) -> Dict[str, str]:
    """
    Analyse le texte OCR et retourne un dictionnaire avec les champs détectés.
    Les valeurs peuvent être vides si elles ne sont pas trouvées.
    """
    email = extract_email(text)
    phone = extract_phone(text)
    website = extract_website(text, email)

    phone_digits = re.sub(r"\D", "", phone)

    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]

    prenom = ""
    nom = ""
    societe = ""
    fonction = ""
    adresse_parts: list[str] = []

    for line in lines:
        line_lower = line.lower()

        # Ignorer les lignes qui contiennent les champs déjà détectés
        if email and email in line_lower:
            continue
        if phone_digits and len(phone_digits) >= 8 and phone_digits in re.sub(r"\D", "", line):
            continue
        if website and website.replace("www.", "").split("/")[0] in line_lower:
            continue

        # Adresse
        if any(kw in line_lower for kw in _ADDRESS_KEYWORDS) or _POSTAL_CODE_RE.search(line):
            adresse_parts.append(line)
            continue

        # Fonction
        words_in_line = set(re.split(r"[\s,/\-]+", line_lower))
        if words_in_line & _JOB_KEYWORDS and not fonction:
            fonction = line
            continue

        # Société
        if any(kw in line_lower for kw in _COMPANY_KEYWORDS) and not societe:
            societe = line
            continue

        # Nom / Prénom (heuristique nom propre)
        if _NAME_RE.match(line) and not prenom:
            parts = line.split()
            prenom = parts[0]
            nom = " ".join(parts[1:])
            continue

    # Si la société n'a pas été trouvée, on prend la première ligne non attribuée
    # qui n'est pas un nom ni un champ technique
    if not societe:
        for line in lines:
            line_lower = line.lower()
            if email and email in line_lower:
                continue
            if phone and re.sub(r"\D", "", phone) in re.sub(r"\D", "", line):
                continue
            if website and website.replace("www.", "") in line_lower:
                continue
            if any(kw in line_lower for kw in _ADDRESS_KEYWORDS):
                continue
            # Pas le nom détecté
            if prenom and line.startswith(prenom):
                continue
            # Ignorer les lignes très courtes ou purement numériques
            if len(line) < 3 or re.match(r"^[\d\s\+\-\.\(\)]+$", line):
                continue
            societe = line
            break

    return {
        "prenom": prenom,
        "nom": nom,
        "societe": societe,
        "fonction": fonction,
        "telephone": phone,
        "email": email,
        "site_web": website,
        "adresse": ", ".join(adresse_parts),
    }
