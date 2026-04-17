import { useState } from "react";
import "./App.css";

export default function App() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [siteUrl, setSiteUrl] = useState("");
  const [csvFile, setCsvFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const sanitize = (str) => str.trim();

  const validate = () => {
    if (!title.trim()) return "Title is required";
    if (!description.trim()) return "Description is required";
    if (!siteUrl.trim()) return "Site URL is required";
    if (!csvFile) return "CSV file is required";
    if (!csvFile.name.endsWith(".csv")) return "File must be a CSV";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);
    const err = validate();
    if (err) {
      setError(err);
      setIsSubmitting(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append("title", sanitize(title));
      formData.append("description", sanitize(description));
      formData.append("site", sanitize(siteUrl));
      formData.append("file", csvFile);
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

      const res = await fetch(`${API_BASE_URL}/api/v1/job`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        data = await res.json();
        throw new Error(data.error || "Request failed");
      }

      setSuccess("Content generation succeeded");
      setTitle("");
      setDescription("");
      setSiteUrl("");
      setCsvFile(null);
      document.getElementById("csvInput").value = "";
    } catch (e) {
      setError(e.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="card">
        <h2 className="title">SEO Content Generation</h2>

        <form onSubmit={handleSubmit} className="form">
          <div className="field">
            <label>Title</label>
            <textarea
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter title"
            />
          </div>

          <div className="field">
            <label>Description</label>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter description"
            />
          </div>

          <div className="field">
            <label>Site URL</label>
            <input
              value={siteUrl}
              required
              onChange={(e) => setSiteUrl(e.target.value)}
              placeholder="example.com"
            />
          </div>

          <div className="field">
            <label>CSV File</label>
            <input
              required
              id="csvInput"
              type="file"
              accept=".csv"
              onChange={(e) => setCsvFile(e.target.files[0])}
            />
          </div>

          <button className="btn" disabled={isSubmitting}>
            Submit Job
          </button>

          {error && <p className="error">{error}</p>}
          {success && <p className="success">{success}</p>}
        </form>
      </div>
    </div>
  );
}
