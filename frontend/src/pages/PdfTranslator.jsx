import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
 

const API_BASE = "http://localhost:5000";

const LANGUAGES = [
  { value: "english", label: "English" },
  { value: "hindi", label: "Hindi" },
  { value: "urdu", label: "Urdu" },
  { value: "marathi", label: "Marathi" },
  { value: "punjabi", label: "Punjabi" },
  { value: "bengali", label: "Bengali" },
  { value: "gujarati", label: "Gujarati" },
  { value: "kannada", label: "Kannada" },
  { value: "malayalam", label: "Malayalam" },
  { value: "tamil", label: "Tamil" },
  { value: "telugu", label: "Telugu" },
  { value: "odia", label: "Odia" },
  { value: "assamese", label: "Assamese" },
];

const LANGUAGE_LABELS = LANGUAGES.reduce((acc, lang) => {
  acc[lang.value] = lang.label;
  return acc;
}, {});

const PdfTranslator = () => {
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [targetLanguage, setTargetLanguage] = useState("hindi");
  const [loading, setLoading] = useState(false);
  const [translatedText, setTranslatedText] = useState("");
  const [copied, setCopied] = useState(false);

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [reusingId, setReusingId] = useState(null);

  const fileInputRef = useRef(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/pdf/mine`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setHistory(res.data || []);
      } catch (err) {
        console.log(err);
      } finally {
        setHistoryLoading(false);
      }
    };

    if (token) fetchHistory();
    else setHistoryLoading(false);
  }, [token]);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && selected.type !== "application/pdf") {
      Swal.fire({
        icon: "warning",
        title: "Invalid file",
        text: "Please select a valid PDF file.",
      });
      setFile(null);
      return;
    }
    setTranslatedText("");
    setFile(selected);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      Swal.fire({
        icon: "warning",
        title: "No file selected",
        text: "Please choose a PDF file first.",
      });
      return;
    }

    setTranslatedText("");
    setCopied(false);
    setLoading(true);

    const formData = new FormData();
    formData.append("pdfFile", file);
    formData.append("targetLanguage", targetLanguage);

    try {
      const res = await axios.post(`${API_BASE}/api/pdf/translate`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`,
        },
      });

      setTranslatedText(res.data.translatedText || "");

      const historyRes = await axios.get(`${API_BASE}/api/pdf/mine`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setHistory(historyRes.data || []);
    } catch (err) {
      const message =
        err.response && err.response.data && err.response.data.error
          ? err.response.data.error
          : "Something went wrong. Please try again.";
      Swal.fire({ icon: "error", title: "Translation failed", text: message });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      Swal.fire({ icon: "error", title: "Copy failed", text: "Could not copy text." });
    }
  };

  const handleReuseFile = async (item) => {
    if (!item.storedFileName) {
      Swal.fire({
        icon: "info",
        title: "File not available",
        text: "This file was uploaded before file-history support was added.",
      });
      return;
    }

    setReusingId(item._id);

    try {
      const fileUrl = `${API_BASE}/uploads/${item.storedFileName}`;
      const res = await axios.get(fileUrl, { responseType: "blob" });

      const restoredFile = new File([res.data], item.originalFileName, {
        type: "application/pdf",
      });

      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(restoredFile);

      if (fileInputRef.current) {
        fileInputRef.current.files = dataTransfer.files;

        const changeEvent = new Event("change", { bubbles: true });
        fileInputRef.current.dispatchEvent(changeEvent);
      }

      setTargetLanguage(item.targetLanguage);
      setTranslatedText(item.translatedText || "");
    } catch (err) {
      console.log(err);
      Swal.fire({
        icon: "error",
        title: "Could not load file",
        text: "Failed to fetch the original PDF for reuse.",
      });
    } finally {
      setReusingId(null);
    }
  };

  const handleLogout = () => {
    Swal.fire({
      icon: "question",
      title: "Logout?",
      text: "Are you sure you want to logout?",
      showCancelButton: true,
      confirmButtonText: "Yes, logout",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc3545",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("user");

        Swal.fire({
          icon: "success",
          title: "Logged out",
          timer: 1000,
          showConfirmButton: false,
        }).then(() => {
          navigate("/login");
        });
      }
    });
  };

  return (
    <div className="pdf-translator-app d-flex flex-column bg-light">
      {/* Top bar */}
      <nav className="navbar bg-white border-bottom shadow-sm px-3 px-md-4 py-2 flex-shrink-0">
        <div className="d-flex justify-content-between align-items-center w-100">
          <div>
            <div className="text-uppercase text-primary fw-semibold" style={{ fontSize: "0.7rem" }}>
              Document translation
            </div>
            <h1 className="h5 fw-bold mb-0">📄 PDF Translator</h1>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-outline-danger btn-sm rounded-pill px-3"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main split layout */}
      <div className="pdf-translator-body d-flex flex-grow-1">
        {/* LEFT: form + history */}
        <div className="pdf-sidebar d-flex flex-column bg-white border-end flex-shrink-0">
          <div className="p-3 flex-shrink-0">
            <div className="card border-0 shadow-sm">
              <div className="card-body">
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label htmlFor="pdf-upload" className="form-label fw-semibold">
                      Document
                    </label>
                    <input
                      id="pdf-upload"
                      ref={fileInputRef}
                      type="file"
                      accept="application/pdf"
                      onChange={handleFileChange}
                      className="form-control"
                    />
                    {file && (
                      <div className="form-text text-truncate d-flex align-items-center gap-1">
                        <span className="badge bg-success-subtle text-success-emphasis">
                          Selected
                        </span>
                        {file.name}
                      </div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label htmlFor="target-lang" className="form-label fw-semibold">
                      Translate to
                    </label>
                    <select
                      id="target-lang"
                      value={targetLanguage}
                      onChange={(e) => setTargetLanguage(e.target.value)}
                      className="form-select"
                    >
                      {LANGUAGES.map((lang) => (
                        <option key={lang.value} value={lang.value}>
                          {lang.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary w-100 rounded-pill fw-semibold py-2"
                  >
                    {loading ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        Translating...
                      </>
                    ) : (
                      "Translate document"
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* History list — scrolls independently */}
          <div className="px-3 pb-3 flex-grow-1 d-flex flex-column" style={{ minHeight: 0 }}>
            <div className="text-uppercase text-secondary fw-semibold mb-2 flex-shrink-0" style={{ fontSize: "0.75rem" }}>
              Your previous files
            </div>

            <div className="pdf-scroll flex-grow-1">
              {historyLoading && (
                <div className="d-flex align-items-center gap-2 text-muted small">
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                  Loading history...
                </div>
              )}

              {!historyLoading && history.length === 0 && (
                <p className="text-muted small mb-0">No previous translations found.</p>
              )}

              {!historyLoading && (
                <div className="list-group list-group-flush">
                  {history.map((item) => (
                    <button
                      type="button"
                      key={item._id}
                      onClick={() => reusingId === null && handleReuseFile(item)}
                      disabled={!item.storedFileName || reusingId !== null}
                      className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center rounded mb-1 border ${
                        reusingId === item._id ? "bg-light" : ""
                      }`}
                    >
                      <div className="text-start" style={{ minWidth: 0 }}>
                        <div className="fw-semibold text-truncate">
                          {LANGUAGE_LABELS[item.targetLanguage] || item.targetLanguage}
                        </div>
                        <div className="text-muted small">
                          <span className="badge bg-secondary-subtle text-secondary-emphasis me-1">
                            {item.status}
                          </span>
                          {new Date(item.createdAt).toLocaleDateString()}
                        </div>
                      </div>

                      {reusingId === item._id && (
                        <span
                          className="spinner-border spinner-border-sm text-secondary flex-shrink-0"
                          role="status"
                          aria-hidden="true"
                        ></span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT: preview / translated text */}
        <div className="pdf-main d-flex flex-column flex-grow-1">
          {loading && (
            <div className="d-flex align-items-center justify-content-center flex-grow-1">
              <div className="text-center">
                <span
                  className="spinner-border text-primary mb-2"
                  role="status"
                  aria-hidden="true"
                ></span>
                <p className="text-muted mb-0">Reading and translating your document</p>
              </div>
            </div>
          )}

          {!loading && translatedText && (
            <div className="d-flex flex-column flex-grow-1 p-3" style={{ minHeight: 0 }}>
              <div className="d-flex justify-content-between align-items-center mb-3 flex-shrink-0">
                <span className="text-uppercase text-secondary fw-semibold" style={{ fontSize: "0.75rem" }}>
                  Translated text
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(translatedText)}
                  className="btn btn-outline-primary btn-sm rounded-pill"
                >
                  {copied ? "✓ Copied" : "Copy"}
                </button>
              </div>
              <div
                className="pdf-scroll flex-grow-1 bg-white border rounded-3 shadow-sm p-3"
                style={{ whiteSpace: "pre-wrap", lineHeight: 1.75 }}
              >
                {translatedText}
              </div>
            </div>
          )}

          {!loading && !translatedText && previewUrl && (
            <div className="d-flex flex-column flex-grow-1 p-3" style={{ minHeight: 0 }}>
              <span className="text-uppercase text-secondary fw-semibold mb-3 flex-shrink-0" style={{ fontSize: "0.75rem" }}>
                Document preview
              </span>
              <iframe
                src={previewUrl}
                title="PDF preview"
                className="flex-grow-1 w-100 bg-white border rounded-3 shadow-sm"
                style={{ minHeight: "300px" }}
              />
            </div>
          )}

          {!loading && !translatedText && !previewUrl && (
            <div className="d-flex align-items-center justify-content-center flex-grow-1 p-4">
              <div className="text-center text-muted">
                 
                <p className="mb-0">Select a PDF to see its preview here</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PdfTranslator;