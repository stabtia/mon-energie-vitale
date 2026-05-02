"""
Carte de Visite OCR — Application Streamlit locale.

Compatible desktop et mobile (iPhone / Android).

Flux :
  1. Capturer avec la caméra ou importer un fichier (JPG/PNG/PDF).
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
    layout="centered",          # centré = meilleur rendu mobile ET desktop
    initial_sidebar_state="collapsed",  # fermé par défaut sur mobile
)

# ---------------------------------------------------------------------------
# CSS — responsive, lisible sur petit écran
# ---------------------------------------------------------------------------

st.markdown(
    """
    <style>
    /* Titre principal */
    .main-title {
        font-size: 1.6rem;
        font-weight: 700;
        color: #2E4057;
        margin-bottom: 0.2rem;
    }
    .sub-title {
        color: #6b7280;
        font-size: 0.9rem;
        margin-bottom: 1rem;
    }
    .section-label {
        font-size: 1rem;
        font-weight: 600;
        color: #2E4057;
        margin-top: 0.8rem;
        margin-bottom: 0.3rem;
    }
    .badge-local {
        background: #d1fae5;
        color: #065f46;
        padding: 2px 10px;
        border-radius: 12px;
        font-size: 0.78rem;
        font-weight: 600;
    }
    /* Boutons plus grands sur mobile */
    .stButton > button, .stFormSubmitButton > button {
        width: 100%;
        padding: 0.6rem 1rem;
        font-size: 1rem;
    }
    /* Champs de formulaire confortables au toucher */
    .stTextInput input {
        font-size: 1rem;
        padding: 0.5rem;
    }
    </style>
    """,
    unsafe_allow_html=True,
)


# ---------------------------------------------------------------------------
# Fonctions utilitaires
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
        st.session_state.pop("pending_contact", None)
        st.session_state.pop("force_save", None)
        st.rerun()
    except Exception as e:
        st.error(f"Erreur lors de l'enregistrement : {e}")


def _load_image_from_pdf(file_bytes: bytes) -> Image.Image:
    """Convertit la première page d'un PDF en image PIL."""
    from pdf2image import convert_from_bytes
    pages = convert_from_bytes(file_bytes, dpi=200)
    if len(pages) > 1:
        st.caption(f"PDF multi-pages — seule la première page est traitée ({len(pages)} pages).")
    return pages[0]


# ---------------------------------------------------------------------------
# Barre latérale — paramètres (accessible via le menu ☰ sur mobile)
# ---------------------------------------------------------------------------

with st.sidebar:
    st.markdown("## ⚙️ Paramètres")

    ocr_engine = st.selectbox(
        "Moteur OCR",
        ["Tesseract", "PaddleOCR"],
        help=(
            "Tesseract : léger, nécessite le binaire système.\n"
            "PaddleOCR : plus précis, ~500 Mo de modèles au premier lancement."
        ),
    )

    ocr_lang = st.selectbox(
        "Langue",
        ["fra+eng", "fra", "eng"],
        help="Langue(s) Tesseract. Ignoré par PaddleOCR.",
    )

    excel_path = st.text_input(
        "Fichier Excel",
        value="contacts_cartes_visite.xlsx",
    )

    st.markdown("---")
    st.markdown(
        '<span class="badge-local">🔒 100 % local</span>',
        unsafe_allow_html=True,
    )
    st.caption("Aucune donnée envoyée sur internet.")
    st.markdown("---")

    if os.path.exists(excel_path):
        with open(excel_path, "rb") as fh:
            st.download_button(
                label="⬇️ Télécharger Excel",
                data=fh,
                file_name=os.path.basename(excel_path),
                mime="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            )

# ---------------------------------------------------------------------------
# En-tête
# ---------------------------------------------------------------------------

st.markdown('<div class="main-title">📇 Carte de Visite OCR</div>', unsafe_allow_html=True)
st.markdown(
    '<div class="sub-title">Photographiez ou importez une carte de visite pour enregistrer le contact automatiquement.</div>',
    unsafe_allow_html=True,
)

# ---------------------------------------------------------------------------
# Étape 1 — Source de l'image : Caméra ou Fichier
# ---------------------------------------------------------------------------

tab_camera, tab_file = st.tabs(["📷 Caméra", "📁 Fichier"])

image: Image.Image | None = None
source_name = ""

with tab_camera:
    st.caption("Pointez l'appareil photo vers la carte de visite, puis prenez la photo.")
    camera_photo = st.camera_input("Prendre une photo", label_visibility="collapsed")
    if camera_photo is not None:
        image = Image.open(camera_photo)
        source_name = "photo_camera.jpg"

with tab_file:
    st.caption("Importez un fichier JPG, PNG ou PDF depuis votre appareil.")
    uploaded_file = st.file_uploader(
        "Choisir un fichier",
        type=["jpg", "jpeg", "png", "pdf"],
        label_visibility="collapsed",
    )
    if uploaded_file is not None and image is None:
        if uploaded_file.type == "application/pdf":
            try:
                with st.spinner("Conversion du PDF…"):
                    image = _load_image_from_pdf(uploaded_file.read())
            except ImportError:
                st.error("Installez **pdf2image** et **poppler** pour lire les PDF (voir INSTALL.md).")
                st.stop()
            except Exception as exc:
                st.error(f"Erreur PDF : {exc}")
                st.stop()
        else:
            image = Image.open(uploaded_file)
        source_name = uploaded_file.name

# ---------------------------------------------------------------------------
# Étape 2 — Affichage de l'image
# ---------------------------------------------------------------------------

if image is not None:

    st.markdown('<div class="section-label">🖼️ Image</div>', unsafe_allow_html=True)
    st.image(image, caption=source_name, use_container_width=True)

    # ---- Étape 3 — OCR --------------------------------------------------
    st.markdown('<div class="section-label">📝 Texte extrait</div>', unsafe_allow_html=True)

    with st.spinner(f"OCR en cours ({ocr_engine})…"):
        try:
            raw_text = extract_text_from_image(image, engine=ocr_engine, lang=ocr_lang)
        except (ImportError, RuntimeError) as exc:
            st.error(str(exc))
            st.stop()

    if raw_text.strip():
        with st.expander("Voir le texte brut OCR", expanded=False):
            st.text(raw_text)
    else:
        st.warning(
            "Aucun texte détecté. Vérifiez la netteté de l'image et la langue sélectionnée (menu ⚙️)."
        )

    st.divider()

    # ---- Étape 4 — Formulaire de validation -----------------------------
    st.markdown('<div class="section-label">✏️ Vérification des informations</div>', unsafe_allow_html=True)
    st.caption("Corrigez les champs si nécessaire avant d'enregistrer.")

    detected = extract_fields(raw_text)

    with st.form("contact_form", clear_on_submit=False):

        # Champs en colonne unique pour mobile
        prenom   = st.text_input("Prénom",    value=detected.get("prenom", ""))
        nom      = st.text_input("Nom",        value=detected.get("nom", ""))
        societe  = st.text_input("Société",    value=detected.get("societe", ""))
        fonction = st.text_input("Fonction",   value=detected.get("fonction", ""))
        telephone = st.text_input("Téléphone", value=detected.get("telephone", ""))
        email     = st.text_input("Email",     value=detected.get("email", ""))
        site_web  = st.text_input("Site web",  value=detected.get("site_web", ""))
        adresse   = st.text_input("Adresse",   value=detected.get("adresse", ""))

        if not detected.get("email") and not detected.get("telephone"):
            st.caption("⚠️ Ni email ni téléphone détectés — la vérification de doublons ne sera pas disponible.")

        submitted = st.form_submit_button("💾 Enregistrer le contact", type="primary")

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
                    f"**Doublon détecté** :\n\n📌 {duplicate_info}\n\n"
                    "Cliquez sur **Enregistrer quand même** ci-dessous pour forcer l'ajout."
                )
                st.session_state["pending_contact"] = contact
                st.session_state["force_save"] = True
            else:
                _do_save(contact, excel_path)

    if st.session_state.get("force_save") and st.session_state.get("pending_contact"):
        if st.button("⚠️ Enregistrer quand même (forcer)", type="secondary"):
            _do_save(st.session_state["pending_contact"], excel_path)

# ---------------------------------------------------------------------------
# Étape 5 — Tableau des contacts
# ---------------------------------------------------------------------------

st.divider()
st.markdown('<div class="section-label">📋 Contacts enregistrés</div>', unsafe_allow_html=True)

df = load_contacts(excel_path)

if df.empty:
    st.info("Aucun contact enregistré. Importez une carte de visite pour commencer.")
else:
    st.dataframe(df, use_container_width=True, hide_index=True, height=min(400, 65 + len(df) * 35))
    st.caption(f"Total : **{len(df)}** contact(s) — `{os.path.abspath(excel_path)}`")
