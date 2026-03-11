const express = require("express");
const cors = require("cors");
const Joi = require("joi"); // [cite: 447]
const app = express();

app.use(cors()); // [cite: 449]
app.use(express.json()); // [cite: 450]

const JSON_SERVER_URL = "http://localhost:3000/quotes"; // [cite: 451]

// 1. Validare ID (Middleware) - Verifică dacă ID-ul din URL este număr 
const validateId = (req, res, next) => {
    if (isNaN(req.params.id)) {
        return res.status(400).json({ error: "Invalid ID format" }); // [cite: 456]
    }
    next(); // [cite: 459]
};

// 2. Schema de validare pentru datele citatului [cite: 461]
const quoteSchema = Joi.object({
    author: Joi.string().min(2).required(), // [cite: 462]
    quote: Joi.string().min(5).required()   // [cite: 464]
});

// GET - Preluarea tuturor citatelor [cite: 470]
app.get("/api/quotes", async (req, res) => {
    try {
        const response = await fetch(JSON_SERVER_URL);
        const data = await response.json();
        res.json(data); // [cite: 472]
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch quotes" }); // [cite: 475]
    }
});

// POST - Adăugarea unui citat nou (cu VALIDARE) [cite: 478, 479]
app.post("/api/quotes", async (req, res) => {
    // Validăm datele primite [cite: 480]
    const { error } = quoteSchema.validate(req.body);
    if (error) {
        return res.status(400).json({ error: error.details[0].message }); // [cite: 483]
    }

    try {
        const response = await fetch(JSON_SERVER_URL);
        const quotes = await response.json();
        
        // Generăm un ID numeric unic [cite: 488, 489]
        const newId = quotes.length > 0 ? Math.max(...quotes.map(q => Number(q.id))) + 1 : 1;
        const newQuote = { id: newId.toString(), ...req.body }; // [cite: 490]

        const postResponse = await fetch(JSON_SERVER_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newQuote), // [cite: 495]
        });
        const data = await postResponse.json();
        res.status(postResponse.status).json(data); // [cite: 501]
    } catch (error) {
        res.status(500).json({ error: "Failed to add quote" }); // [cite: 503]
    }
});

// PUT - Actualizarea unui citat (cu VALIDARE ID și DATE) [cite: 506, 507]
app.put("/api/quotes/:id", validateId, async (req, res) => {
    const { error } = quoteSchema.validate(req.body); // 
    if (error) {
        return res.status(400).json({ error: error.details[0].message }); // [cite: 510]
    }

    try {
        const quoteId = req.params.id; // [cite: 512]
        const updatedQuote = { id: quoteId, ...req.body }; // [cite: 514]
        
        const response = await fetch(`${JSON_SERVER_URL}/${quoteId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(updatedQuote), // [cite: 517]
        });

        if (!response.ok) {
            return res.status(404).json({ error: "Quote not found" }); // [cite: 522]
        }

        const data = await response.json();
        res.status(response.status).json(data); // [cite: 527]
    } catch (error) {
        res.status(500).json({ error: "Failed to update quote" }); // [cite: 530]
    }
});

// DELETE - Ștergerea unui citat (cu VALIDARE ID) [cite: 533, 534]
app.delete("/api/quotes/:id", validateId, async (req, res) => {
    try {
        const quoteId = req.params.id; // [cite: 535]
        
        // Verificăm dacă există citatul înainte de ștergere [cite: 536, 537]
        const checkResponse = await fetch(`${JSON_SERVER_URL}/${quoteId}`);
        if (!checkResponse.ok) {
            return res.status(404).json({ error: "Quote not found" }); // [cite: 543]
        }

        await fetch(`${JSON_SERVER_URL}/${quoteId}`, { method: "DELETE" }); // [cite: 544]
        res.status(200).json({ message: "Quote deleted successfully" }); // [cite: 544]
    } catch (error) {
        res.status(500).json({ error: "Failed to delete quote" }); // [cite: 401]
    }
});

const port = 5000; // [cite: 550]
app.listen(port, () => console.log(`Server running on http://localhost:${port}`)); // [cite: 551]