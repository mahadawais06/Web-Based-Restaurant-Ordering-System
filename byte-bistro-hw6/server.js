// Name: Mahad Awais
// Class: CS 290 – Web Development
// HW6: Express server that serves the Zinger Pizza site and saves customer reviews

const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Serve the static site files from the public folder
app.use(express.static(path.join(__dirname, 'public')));

// Let the server read JSON data sent from fetch()
app.use(express.json());

// Location of the saved reviews (project root folder)
const reviewsFile = path.join(__dirname, 'reviews.json');

// GET /reviews: read reviews.json and send the reviews to the browser
app.get('/reviews', (req, res) => {
  fs.readFile(reviewsFile, 'utf8', (err, data) => {
    if (err) {
      console.error('Error reading reviews.json:', err);
      return res.status(500).json({ error: 'Could not load reviews.' });
    }

    let reviews = [];
    try {
      reviews = JSON.parse(data);
    } catch {
      console.error('Invalid JSON format');
    }

    res.json(reviews);
  });
});

// POST /submit-review: add a new review to reviews.json
app.post('/submit-review', (req, res) => {
  const newReview = req.body;

  fs.readFile(reviewsFile, 'utf8', (err, data) => {
    let reviews = [];

    if (!err && data) {
      try {
        reviews = JSON.parse(data);
      } catch (parseErr) {
        console.error('Error parsing existing reviews:', parseErr);
      }
    }

    reviews.push(newReview);

    fs.writeFile(reviewsFile, JSON.stringify(reviews, null, 2), (writeErr) => {
      if (writeErr) {
        console.error('Error writing to reviews.json:', writeErr);
        return res.status(500).json({ error: 'Failed to save review.' });
      }

      res.status(200).json({ message: 'Review saved successfully!' });
    });
  });
});

// Start the server
app.listen(PORT, () => {
  console.log(`Byte Bistro server running at http://localhost:${PORT}`);
});
