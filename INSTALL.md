# Installation — Carte de Visite OCR

Application locale Python/Streamlit pour extraire les contacts depuis des photos de cartes de visite.

---

## Prérequis système

### Python
Python 3.9 ou supérieur recommandé.

### Tesseract OCR (moteur par défaut)

**Ubuntu / Debian**
```bash
sudo apt-get update
sudo apt-get install tesseract-ocr tesseract-ocr-fra tesseract-ocr-eng
```

**macOS (Homebrew)**
```bash
brew install tesseract
brew install tesseract-lang   # inclut toutes les langues
```

**Windows**
Téléchargez l'installeur depuis :
https://github.com/UB-Mannheim/tesseract/wiki

Ajoutez le dossier d'installation à votre variable d'environnement `PATH`
(ex. `C:\Program Files\Tesseract-OCR`).

Vérification :
```bash
tesseract --version
tesseract --list-langs   # doit afficher "fra" et "eng"
```

### Poppler (pour lire les PDF)

**Ubuntu / Debian**
```bash
sudo apt-get install poppler-utils
```

**macOS**
```bash
brew install poppler
```

**Windows**
Téléchargez depuis https://github.com/oschwartz10612/poppler-windows/releases
et ajoutez `bin/` à votre `PATH`.

---

## Installation des dépendances Python

```bash
# 1. Cloner ou copier le projet
cd mon-energie-vitale

# 2. Créer un environnement virtuel (recommandé)
python -m venv .venv
source .venv/bin/activate      # Linux / macOS
# .venv\Scripts\activate       # Windows

# 3. Installer les dépendances
pip install -r requirements.txt
```

---

## Lancer l'application

```bash
streamlit run app.py
```

L'application s'ouvre automatiquement dans votre navigateur à l'adresse
`http://localhost:8501`.

---

## Option : PaddleOCR (meilleure précision)

PaddleOCR offre une meilleure précision sur les polices modernes,
au prix d'un téléchargement initial d'environ 500 Mo.

```bash
pip install paddlepaddle paddleocr
```

Décommentez ensuite les lignes correspondantes dans `requirements.txt`,
puis sélectionnez **PaddleOCR** dans le menu latéral de l'application.

---

## Structure du projet

```
mon-energie-vitale/
├── app.py                      # Interface Streamlit principale
├── ocr_engine.py               # Abstraction Tesseract / PaddleOCR
├── field_extractor.py          # Détection des champs par regex
├── excel_manager.py            # Lecture/écriture Excel (openpyxl)
├── requirements.txt            # Dépendances Python
├── INSTALL.md                  # Ce fichier
└── contacts_cartes_visite.xlsx # Créé automatiquement au premier enregistrement
```

---

## Dépannage

| Problème | Solution |
|---|---|
| `TesseractNotFoundError` | Vérifiez que le binaire `tesseract` est dans le PATH |
| `fra` non disponible | Installez `tesseract-ocr-fra` (Linux) ou les langues via l'installeur Windows |
| PDF ne s'ouvre pas | Installez `poppler-utils` et redémarrez le terminal |
| Texte mal extrait | Essayez une image plus nette, ou passez à PaddleOCR dans le sidebar |
| Doublons non détectés | Renseignez au moins un email ou un téléphone |
