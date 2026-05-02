"""
Carte de Visite OCR — Application Streamlit locale.

Flux :
  1. L'utilisateur importe une image (JPG/PNG) ou un PDF.
  2. L'OCR extrait le texte brut.
  3. Des heuristiques détectent les champs (nom, email, téléphone…).
  4. L'utilisateur valide / corrige dans un formulaire.
  5. Le contact est enregistré dans contacts_cartes_visite.xlsx.
     Les doublons (même email ou même téléphone) sont signalés.

Aucune donnée n'est envoyée sur internet.
"""

from __future__ import annotations

import os
from datetime import datetime

import streamlit as st
from PIL import Image

from excel_manager import check_duplicate, load_contacts, save_contact
from field_extractor import extract_fields
from ocr_engine import extract_text_from_image

# ---------------------------------------------------------------------------
# Configuration de la page
# ---------------------------------------------------------------------------

st.set_page_config(
    page_title="Carte de Visite OCR",
    page_icon="📇",
    layout="wide",
    initial_sidebar_state="expanded",
)

# ---------------------------------------------------------------------------
# CSS minimal pour un rendu professionnel
# ---------------------------------------------------------------------------

st.markdown(
    """
    <style>
    .main-title {
        font-size: 2rem;
        font-weight: 700;
        color: #2E4057;
        margin-bottom: 0.2rem;
    }
    .sub-title {
        color: #6b7280;
        font-size: 0.95rem;
        margin-bottom: 1.5rem;
    }
    .section-label {
        font-size: 1.05rem;
        font-weight: 600;
        color: #2E4057;
        margin-top: 1rem;
        margin-bottom: 0.4rem;
    }
    .badge-local {
        background: #d1fae5;
        color: #065f46;
        padding: 2px 10px;
        border-radius: 12px;
        font-size: 0.78rem;
        font-weight: 600;
    }
    </style>
    """,
    unsafe_allow_html=True,
)


# ---------------------------------------------------------------------------
# Fonctions utilitaires (définies avant tout widget pour éviter NameError)
# ---------------------------------------------------------------------------

def _do_save(contact: dict, path: str) -> None:
    """Enregistre le contact dans Excel et affiche une confirmation."""
    try:
        save_contact(contact, path)
        st.success(
            f"✅ Contact enregistré dans **{path}**  \n"
            f"*{contact.get('prenom', '')} {contact.get('nom', '')}* "
            f"— {contact.get('societe', '')}",
        )
        # Effacer l'état de doublon en attente puis rafraîchir
        st.session_state.pop("pending_contact", None)
        st.session_state.pop("force_save", None)
        st.rerun()
    except Exception as e:
        st.error(f"Erreur lors de l'enregistrement : {e}")


# ---------------------------------------------------------------------------
# Barre latérale — paramètres
# ---------------------------------------------------------------------------

with st.sidebar:
    st.markdown("## ⚙️ Paramètres")

    ocr_engine = st.selectbox(
        "Moteur OCR",
        ["Tesseract", "PaddleOCR"],
        help=(
            "Tesseract : léger, nécessite l'installation du binaire système.\n"
            "PaddleOCR : plus précis, télécharge ~500 Mo de modèles au premier lancement."
        ),
    )

    ocr_lang = st.selectbox(
        "Langue principale",
        ["fra+eng", "fra", "eng"],
        help="Langue(s) Tesseract. Ignoré par PaddleOCR (détection automatique).",
    )

    excel_path = st.text_input(
        "Fichier Excel de sortie",
        value="contacts_cartes_visite.xlsx",
        help="Chemin relatif ou absolu du fichier de contacts.",
    )

    st.markdown("---")
    st.markdown(
        '<span class="badge-local">🔒 100 % local</span> Aucune donnée envoyée sur internet.',
        unsafe_allow_html=True,
    )
    st.markdown("---")

    # Bouton de téléchargement si le fichier existe déjà
    if os.path.exists(excel_path):
        with open(excel_path, "rb") as fh:
            st.download_button(
                label="⬇️ Télécharger le fichier Excel",
                data=fh,
                file_name=os.path.basename(excel_path),
                mime="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            )

# ---------------------------------------------------------------------------
# En-tête principal
# ---------------------------------------------------------------------------

st.markdown(
    '<div class="main-title">📇 Carte de Visite — Extracteur de Contacts</div>',
    unsafe_allow_html=True,
)
st.markdown(
    '<div class="sub-title">Importez une photo de carte de visite pour extraire et enregistrer les informations automatiquement.</div>',
    unsafe_allow_html=True,
)

# ---------------------------------------------------------------------------
# Étape 1 — Import de fichier
# ---------------------------------------------------------------------------

uploaded_file = st.file_uploader(
    "Importer une carte de visite",
    type=["jpg", "jpeg", "png", "pdf"],
    help="Formats acceptés : JPG, PNG, PDF (première page utilisée pour les PDF).",
)

if uploaded_file is not None:

    # ---- Chargement de l'image ------------------------------------------
    image: Image.Image | None = None

    if uploaded_file.type == "application/pdf":
        try:
            from pdf2image import convert_from_bytes

            with st.spinner("Conversion du PDF en image…"):
                pages = convert_from_bytes(uploaded_file.read(), dpi=200)
            image = pages[0]
            if len(pages) > 1:
                st.caption(
                    f"PDF multi-pages — seule la première page est traitée "
                    f"({len(pages)} page(s) au total)."
                )
        except ImportError:
            st.error(
                "**pdf2image** n'est pas installé.\n\n"
                "Lancez : `pip install pdf2image`  \n"
                "Puis installez **poppler** (voir INSTALL.md)."
            )
            st.stop()
        except Exception as exc:
            st.error(f"Erreur lors de la conversion du PDF : {exc}")
            st.stop()
    else:
        try:
            image = Image.open(uploaded_file)
        except Exception as exc:
            st.error(f"Impossible d'ouvrir l'image : {exc}")
            st.stop()

    # ---- Étape 2 — Affichage image + texte OCR --------------------------
    col_img, col_ocr = st.columns([1, 1], gap="large")

    with col_img:
        st.markdown('<div class="section-label">🖼️ Image importée</div>', unsafe_allow_html=True)
        st.image(image, caption=uploaded_file.name, use_container_width=True)

    with col_ocr:
        st.markdown('<div class="section-label">📝 Texte extrait (OCR)</div>', unsafe_allow_html=True)

        with st.spinner(f"Extraction OCR en cours avec {ocr_engine}…"):
            try:
                raw_text = extract_text_from_image(image, engine=ocr_engine, lang=ocr_lang)
            except (ImportError, RuntimeError) as exc:
                st.error(str(exc))
                st.stop()

        if raw_text.strip():
            st.text_area(
                "Texte brut",
                value=raw_text,
                height=280,
                disabled=True,
                label_visibility="collapsed",
            )
        else:
            st.warning(
                "Aucun texte détecté.\n\n"
                "Vérifiez que :\n"
                "- L'image est nette et bien éclairée.\n"
                "- Le moteur OCR et la langue sont correctement configurés (voir sidebar)."
            )

    st.divider()

    # ---- Étape 3 & 4 — Extraction des champs + formulaire de validation -
    st.markdown(
        '<div class="section-label">✏️ Validation et correction des informations</div>',
        unsafe_allow_html=True,
    )
    st.caption("Les champs ont été pré-remplis automatiquement. Corrigez-les si nécessaire avant d'enregistrer.")

    detected = extract_fields(raw_text)

    with st.form("contact_form", clear_on_submit=False):
        col_a, col_b = st.columns(2, gap="large")

        with col_a:
            prenom   = st.text_input("Prénom",   value=detected.get("prenom", ""))
            nom      = st.text_input("Nom",       value=detected.get("nom", ""))
            societe  = st.text_input("Société",   value=detected.get("societe", ""))
            fonction = st.text_input("Fonction",  value=detected.get("fonction", ""))

        with col_b:
            telephone = st.text_input("Téléphone", value=detected.get("telephone", ""))
            email     = st.text_input("Email",     value=detected.get("email", ""))
            site_web  = st.text_input("Site web",  value=detected.get("site_web", ""))
            adresse   = st.text_input("Adresse",   value=detected.get("adresse", ""))

        st.markdown("")

        if not detected.get("email") and not detected.get("telephone"):
            st.caption(
                "⚠️ Ni l'email ni le téléphone n'ont été détectés — "
                "la vérification de doublons ne sera pas disponible."
            )

        submitted = st.form_submit_button(
            "💾 Enregistrer le contact",
            type="primary",
        )

        # ---- Traitement à la soumission du formulaire -------------------
        if submitted:
            contact = {
                "prenom":    prenom.strip(),
                "nom":       nom.strip(),
                "societe":   societe.strip(),
                "fonction":  fonction.strip(),
                "telephone": telephone.strip(),
                "email":     email.strip().lower(),
                "site_web":  site_web.strip(),
                "adresse":   adresse.strip(),
                "date_ajout": datetime.now().strftime("%d/%m/%Y %H:%M"),
            }

            is_duplicate, duplicate_info = check_duplicate(contact, excel_path)

            if is_duplicate:
                st.warning(
                    f"**Doublon détecté** — Ce contact semble déjà exister :\n\n"
                    f"📌 {duplicate_info}\n\n"
                    "Cliquez sur **Enregistrer quand même** ci-dessous pour forcer l'ajout."
                )
                st.session_state["pending_contact"] = contact
                st.session_state["force_save"] = True
            else:
                _do_save(contact, excel_path)

    # Bouton "forcer l'enregistrement" affiché hors formulaire
    # (les boutons imbriqués dans st.form ne peuvent pas déclencher d'autres actions)
    if st.session_state.get("force_save") and st.session_state.get("pending_contact"):
        if st.button("⚠️ Enregistrer quand même (forcer)", type="secondary"):
            _do_save(st.session_state["pending_contact"], excel_path)

# ---------------------------------------------------------------------------
# Étape 6 — Tableau des contacts existants
# ---------------------------------------------------------------------------

st.divider()
st.markdown('<div class="section-label">📋 Contacts enregistrés</div>', unsafe_allow_html=True)

df = load_contacts(excel_path)

if df.empty:
    st.info("Aucun contact enregistré pour l'instant. Importez une carte de visite pour commencer.")
else:
    st.dataframe(
        df,
        use_container_width=True,
        hide_index=True,
        height=min(400, 65 + len(df) * 35),
    )
    st.caption(
        f"Total : **{len(df)}** contact(s) enregistré(s) — "
        f"Fichier : `{os.path.abspath(excel_path)}`"
    )
