const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

const JSON_SERVER_URL = "http://localhost:3000/quotes";

// GET - Preluarea citatelor
app.get("/api/quotes", async (req, res) => {
    try {
        const response = await fetch(JSON_SERVER_URL);
        const data = await response.json();
        res.json(data);
    } catch (error) {
        res.status(500).json({ error: "Nu s-au putut prelua citatele" });
    }
});

// POST - Adăugarea unui citat nou
app.post("/api/quotes", async (req, res) => {
    try {
        const response = await fetch(JSON_SERVER_URL);
        const quotes = await response.json();
        const newId = quotes.length > 0 ? Math.max(...quotes.map(q => Number(q.id))) + 1 : 1;
        const newQuote = { id: newId.toString(), ...req.body };

        const postResponse = await fetch(JSON_SERVER_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newQuote),
        });
        const data = await postResponse.json();
        res.status(postResponse.status).json(data);
    } catch (error) {
        res.status(500).json({ error: "Failed to add quote" });
    }
});

// PUT - Actualizarea unui citat
app.put("/api/quotes/:id", async (req, res) => {
    try {
        const quoteId = req.params.id;
        const updatedQuote = { id: quoteId, ...req.body };
        const response = await fetch(`${JSON_SERVER_URL}/${quoteId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updatedQuote),
        });
        const data = await response.json();
        res.status(response.status).json(data);
    } catch (error) {
        res.status(500).json({ error: "Failed to update quote" });
    }
});

// DELETE - Ștergerea unui citat
app.delete("/api/quotes/:id", async (req, res) => {
    try {
        const response = await fetch(`${JSON_SERVER_URL}/${req.params.id}`, {
            method: "DELETE",
        });
        if (response.ok) {
            res.status(200).json({ message: "Quote deleted" });
        } else {
            res.status(response.status).json({ error: "Failed to delete" });
        }
    } catch (error) {
        res.status(500).json({ error: "Failed to delete quote" });
    }
});

const port = 5000;
app.listen(port, () => console.log(`Server running on http://localhost:${port}`));