from io import BytesIO
import xml.etree.ElementTree as ET
import zipfile

from pypdf import PdfReader


def extract_text_from_pdf(data: bytes) -> str:
    reader = PdfReader(BytesIO(data))
    parts = []
    for page in reader.pages:
        page_text = page.extract_text()
        if page_text:
            parts.append(page_text)
    return "\n".join(parts)


def extract_text_from_docx(data: bytes) -> str:
    """Extract text from a .docx archive using only the Python standard library."""
    with zipfile.ZipFile(BytesIO(data)) as zf:
        if "word/document.xml" not in zf.namelist():
            raise ValueError("Invalid DOCX file")
        xml_bytes = zf.read("word/document.xml")

    root = ET.fromstring(xml_bytes)
    ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
    lines: list[str] = []
    for para in root.findall(".//w:p", ns):
        texts = [t.text for t in para.findall(".//w:t", ns) if t.text]
        if texts:
            lines.append("".join(texts))
    return "\n".join(lines)


def extract_resume_text(data: bytes, filename: str) -> str:
    lower = (filename or "").lower()
    if data.startswith(b"%PDF") or lower.endswith(".pdf"):
        return extract_text_from_pdf(data)
    if lower.endswith(".docx") or data.startswith(b"PK\x03\x04"):
        return extract_text_from_docx(data)
    raise ValueError("Unsupported file format. Please upload a PDF or DOCX file.")
