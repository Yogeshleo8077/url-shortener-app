import React, { useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import "./App.css"; // Hum CSS use karenge ise sundar banane ke liye

const App = () => {
  // Yahan hum 2 variables bana rahe hain (State)
  // originalUrl: jo user input me type karega
  // shortUrl: jo server wapas chota URL banakar dega
  const [originalUrl, setOriginalUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [error, setError] = useState(""); // Agar koi error aaye uske liye

  // Ye function tab chalega jab user "Shorten" button dabayega
  const handleShorten = async (e) => {
    e.preventDefault(); // Form ko refresh hone se rokne ke liye
    setError("");
    setShortUrl("");

    try {
      // Axios ke zariye backend API ko request bhej rahe hain
      const response = await axios.post(
        "https://url-shortener-app-f8co.onrender.com/api/shorten",
        {
          originalUrl: originalUrl,
        },
      );

      // Backend ne jo code diya (jaise '362b2688'), usse hum pura URL bana lenge
      setShortUrl(
        `https://url-shortener-app-f8co.onrender.com/${response.data.shortCode}`,
      );
    } catch (err) {
      setError(
        "Failed to shorten the URL. Check backend connection or format.",
      );
    }
  };

  // Short URL ko copy karne ka function
  const copyToClipboard = () => {
    navigator.clipboard.writeText(shortUrl);
    toast.success("URL Copied!");
  };

  return (
    <>
    <div className="container">
      <h1>✂️ URL Shortener</h1>
      <p>Apna lamba URL yahan daalein aur magic dekhein!</p>

      {/* Form banana zaruri hai taaki 'Enter' dabane pe bhi URL short ho jaye */}
      <form onSubmit={handleShorten}>
        <input
          type="url"
          placeholder="https://example.com/very-long-url..."
          value={originalUrl}
          onChange={(e) => setOriginalUrl(e.target.value)}
          required
        />
        <button type="submit">Shorten</button>
      </form>

      {/* Agar error aayi toh ye dikhega */}
      {error && <p className="error">{error}</p>}

      {/* Agar shortUrl ban gaya hai (API response aa gaya) toh ye section dikhega */}
      {shortUrl && (
        <div className="result-box">
          <p>Aapka Short URL taiyar hai:</p>
          <a href={shortUrl} target="_blank" rel="noreferrer">
            {shortUrl}
          </a>
          <button onClick={copyToClipboard} className="copy-btn">
            Copy
          </button>
        </div>
      )}

    </div>
      {/* Toast Notification */}
      <Toaster position="top-center" />
    </>
  );
};

export default App;
