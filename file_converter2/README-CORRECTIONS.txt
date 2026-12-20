FILE CONVERTER - CORRECTED PROJECT PATCH
======================================

This archive contains the full source tree from the uploaded api.zip, with
corrections applied. It intentionally does not include vendor/vendor2 or
private Aspose credentials.

IMPORTANT: Keep your existing vendor2 folder and private credentials file.
Do not replace or delete either one.

INSTALL
-------
1. Back up your current "file convertor" folder.
2. Extract this ZIP over:
   D:\TextToolkit\file convertor
3. Allow the included source files to replace the old ones.
4. Do NOT remove your existing vendor2 folder.
5. Restart PHP:
      Ctrl+C
      php -S localhost:8000
6. Open:
   http://localhost:8000/file%20convertor/index2.html
7. Press Ctrl+F5 in the browser.

CHANGES
-------
- converter2.js resolves PHP endpoints relative to the opened application folder.
  This fixes the root-relative PDF-to-Word endpoint and hard-coded merge endpoint.
- Office merge responses are checked for ZIP signatures and required DOCX/PPTX
  package parts before becoming downloadable output.
- PDF-to-Word and PDF-to-PowerPoint responses are checked before download.
- Office-to-PDF preview requests use the application-relative endpoint and
  verify the returned PDF signature.
- The existing output preview is extended to preview ZIP outputs:
  image files, PDF files, and text/CSV/JSON/XML files inside ZIP archives.
- The output button label now says "Preview before download".
- ZIP preview styles were added to converter.css.
- api/merge-office.php validates the merged Office ZIP package before sending
  it, and has no whitespace before its PHP opening tag.
- api/office-to-pdf.php has no whitespace before its PHP opening tag, avoiding
  accidental bytes before a generated PDF response.

PREVIEW SUPPORT
---------------
The existing preview panel supports PDF, images, XLSX, DOCX, PPTX, and text
outputs. DOCX/PPTX previews are rendered by converting the output document to
PDF through api/office-to-pdf.php. ZIP outputs now show embedded PDFs, images,
and text where supported.

VALIDATION
----------
- converter2.js passed Node.js syntax validation.
- Modified PHP endpoint files passed PHP syntax validation.
- This environment did not have your vendor2 SDK folder, Aspose credentials,
  or Windows PHP ZipArchive runtime. No live Aspose conversion or actual
  Windows Office application test was performed.
