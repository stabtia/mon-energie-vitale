"""
Moteur OCR — abstraction Tesseract / PaddleOCR.

Tesseract est le moteur par défaut (léger, sans téléchargement de modèle).
PaddleOCR offre une meilleure précision sur les polices modernes, au prix
d'un téléchargement initial d'environ 500 Mo.
"""

from __future__ import annotations

import numpy as np
from PIL import Image


# ---------------------------------------------------------------------------
# Tesseract
# ---------------------------------------------------------------------------

def _ocr_tesseract(image: Image.Image, lang: str) -> str:
    try:
        import pytesseract
    except ImportError as exc:
        raise ImportError(
            "pytesseract n'est pas installé.\n"
            "Lancez : pip install pytesseract\n"
            "Puis installez le binaire Tesseract (voir INSTALL.md)."
        ) from exc

    # Légère amélioration du contraste avant OCR
    image = _preprocess(image)
    return pytesseract.image_to_string(image, lang=lang, config="--psm 6")


# ---------------------------------------------------------------------------
# PaddleOCR
# ---------------------------------------------------------------------------

def _ocr_paddle(image: Image.Image, lang: str) -> str:
    try:
        from paddleocr import PaddleOCR
    except ImportError as exc:
        raise ImportError(
            "paddleocr n'est pas installé.\n"
            "Lancez : pip install paddleocr paddlepaddle"
        ) from exc

    paddle_lang = "fr" if "fr" in lang else "en"
    ocr = PaddleOCR(use_angle_cls=True, lang=paddle_lang, show_log=False)

    img_array = np.array(image.convert("RGB"))
    result = ocr.ocr(img_array, cls=True)

    lines: list[str] = []
    if result and result[0]:
        for line in result[0]:
            if line and len(line) >= 2:
                text_info = line[1]
                if text_info:
                    lines.append(text_info[0])

    return "\n".join(lines)


# ---------------------------------------------------------------------------
# Pré-traitement image
# ---------------------------------------------------------------------------

def _preprocess(image: Image.Image) -> Image.Image:
    """Convertit en niveaux de gris pour améliorer la lisibilité OCR."""
    if image.mode not in ("L", "RGB"):
        image = image.convert("RGB")
    return image


# ---------------------------------------------------------------------------
# Point d'entrée public
# ---------------------------------------------------------------------------

def extract_text_from_image(
    image: Image.Image,
    engine: str = "Tesseract",
    lang: str = "fra+eng",
) -> str:
    """
    Extrait le texte d'une image PIL.

    Args:
        image:  Image PIL (JPG, PNG, page PDF convertie).
        engine: "Tesseract" ou "PaddleOCR".
        lang:   Langue(s) Tesseract (ex. "fra+eng") ou code PaddleOCR ("fr"/"en").

    Returns:
        Texte brut extrait.

    Raises:
        ValueError si le moteur est inconnu.
        ImportError si les dépendances ne sont pas installées.
    """
    if engine == "Tesseract":
        return _ocr_tesseract(image, lang)
    if engine == "PaddleOCR":
        return _ocr_paddle(image, lang)
    raise ValueError(f"Moteur OCR inconnu : '{engine}'. Choisissez 'Tesseract' ou 'PaddleOCR'.")
