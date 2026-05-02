"""
Gestion du fichier Excel contacts_cartes_visite.xlsx.

Fonctionnalités :
- Création du classeur avec en-têtes stylisés.
- Lecture vers DataFrame pandas.
- Détection de doublons par email ou numéro de téléphone.
- Ajout d'une ligne avec alternance de couleurs.
"""

from __future__ import annotations

import os
import re
from datetime import datetime
from typing import Dict, Tuple

import openpyxl
from openpyxl.styles import Alignment, Font, PatternFill
import pandas as pd

# ---------------------------------------------------------------------------
# Constantes
# ---------------------------------------------------------------------------

SHEET_NAME = "Contacts"

COLUMNS = [
    "Prénom", "Nom", "Société", "Fonction",
    "Téléphone", "Email", "Site Web", "Adresse", "Date d'ajout",
]

# Largeurs de colonnes (en caractères)
_COL_WIDTHS = [14, 18, 28, 28, 18, 32, 28, 38, 18]

# Couleurs Excel
_HEADER_BG   = "2E4057"   # bleu-gris foncé
_HEADER_FG   = "FFFFFF"   # blanc
_ROW_ALT_BG  = "EBF0F5"   # bleu très clair pour les lignes paires

# Correspondance clé Python → colonne Excel
_FIELD_TO_COL: Dict[str, str] = {
    "prenom":    "Prénom",
    "nom":       "Nom",
    "societe":   "Société",
    "fonction":  "Fonction",
    "telephone": "Téléphone",
    "email":     "Email",
    "site_web":  "Site Web",
    "adresse":   "Adresse",
    "date_ajout": "Date d'ajout",
}


# ---------------------------------------------------------------------------
# Création du classeur
# ---------------------------------------------------------------------------

def _create_workbook(path: str) -> None:
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = SHEET_NAME

    header_font = Font(bold=True, color=_HEADER_FG, size=11)
    header_fill = PatternFill(start_color=_HEADER_BG, end_color=_HEADER_BG, fill_type="solid")
    center = Alignment(horizontal="center", vertical="center")

    for col_idx, col_name in enumerate(COLUMNS, start=1):
        cell = ws.cell(row=1, column=col_idx, value=col_name)
        cell.font = header_font
        cell.fill = header_fill
        cell.alignment = center

    for col_idx, width in enumerate(_COL_WIDTHS, start=1):
        ws.column_dimensions[openpyxl.utils.get_column_letter(col_idx)].width = width

    ws.row_dimensions[1].height = 22
    ws.freeze_panes = "A2"  # figer la ligne d'en-tête

    wb.save(path)


# ---------------------------------------------------------------------------
# Lecture
# ---------------------------------------------------------------------------

def load_contacts(path: str) -> pd.DataFrame:
    """Charge le fichier Excel et retourne un DataFrame (vide si absent)."""
    if not os.path.exists(path):
        return pd.DataFrame(columns=COLUMNS)
    try:
        df = pd.read_excel(path, sheet_name=SHEET_NAME, dtype=str)
        return df.fillna("")
    except Exception:
        return pd.DataFrame(columns=COLUMNS)


# ---------------------------------------------------------------------------
# Détection de doublons
# ---------------------------------------------------------------------------

def check_duplicate(contact: Dict[str, str], path: str) -> Tuple[bool, str]:
    """
    Vérifie si un contact similaire existe déjà (même email OU même téléphone).

    Returns:
        (True, description_du_doublon) ou (False, "").
    """
    df = load_contacts(path)
    if df.empty:
        return False, ""

    email = contact.get("email", "").strip().lower()
    phone_digits = re.sub(r"\D", "", contact.get("telephone", ""))

    def _describe(row: pd.Series) -> str:
        parts = [str(row.get("Prénom", "")), str(row.get("Nom", ""))]
        if row.get("Société", ""):
            parts.append(f"({row['Société']})")
        return " ".join(p for p in parts if p).strip()

    # Doublon par email
    if email:
        mask = df["Email"].str.strip().str.lower() == email
        if mask.any():
            return True, f"Email identique → {_describe(df[mask].iloc[0])}"

    # Doublon par téléphone
    if phone_digits and len(phone_digits) >= 8:
        df["_digits"] = df["Téléphone"].astype(str).apply(lambda x: re.sub(r"\D", "", x))
        mask = df["_digits"] == phone_digits
        if mask.any():
            return True, f"Téléphone identique → {_describe(df[mask].iloc[0])}"

    return False, ""


# ---------------------------------------------------------------------------
# Enregistrement
# ---------------------------------------------------------------------------

def save_contact(contact: Dict[str, str], path: str) -> None:
    """Ajoute une ligne au fichier Excel (le crée si nécessaire)."""
    if not os.path.exists(path):
        _create_workbook(path)

    wb = openpyxl.load_workbook(path)

    # Créer l'onglet s'il n'existe pas (fichier existant sans l'onglet)
    if SHEET_NAME not in wb.sheetnames:
        wb.create_sheet(SHEET_NAME)
        ws = wb[SHEET_NAME]
        _apply_header(ws)
    else:
        ws = wb[SHEET_NAME]

    next_row = ws.max_row + 1

    values = [
        contact.get("prenom", ""),
        contact.get("nom", ""),
        contact.get("societe", ""),
        contact.get("fonction", ""),
        contact.get("telephone", ""),
        contact.get("email", ""),
        contact.get("site_web", ""),
        contact.get("adresse", ""),
        contact.get("date_ajout", datetime.now().strftime("%d/%m/%Y %H:%M")),
    ]

    # Alternance de couleurs de fond sur les lignes de données
    row_fill = None
    if next_row % 2 == 0:
        row_fill = PatternFill(start_color=_ROW_ALT_BG, end_color=_ROW_ALT_BG, fill_type="solid")

    for col_idx, value in enumerate(values, start=1):
        cell = ws.cell(row=next_row, column=col_idx, value=value)
        cell.alignment = Alignment(vertical="center", wrap_text=False)
        if row_fill:
            cell.fill = row_fill

    wb.save(path)


def _apply_header(ws) -> None:
    """Applique les styles d'en-tête à un nouvel onglet."""
    header_font = Font(bold=True, color=_HEADER_FG, size=11)
    header_fill = PatternFill(start_color=_HEADER_BG, end_color=_HEADER_BG, fill_type="solid")
    for col_idx, col_name in enumerate(COLUMNS, start=1):
        cell = ws.cell(row=1, column=col_idx, value=col_name)
        cell.font = header_font
        cell.fill = header_fill
        cell.alignment = Alignment(horizontal="center", vertical="center")
    for col_idx, width in enumerate(_COL_WIDTHS, start=1):
        ws.column_dimensions[openpyxl.utils.get_column_letter(col_idx)].width = width
