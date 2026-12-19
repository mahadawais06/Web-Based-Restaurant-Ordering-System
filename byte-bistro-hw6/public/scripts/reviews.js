// Load reviews from the server when the page loads
fetch('/reviews')
  .then(response => response.json())
  .then(data => {
    data.forEach(renderReview);
  });

// Handle form submission
const form = document.getElementById("reviewForm");

form.addEventListener("submit", function (e) {
  e.preventDefault();  

  const review = {
    name: document.getElementById("name").value.trim(),
    city: document.getElementById("city").value,
    rating: parseInt(document.getElementById("rating").value),
    title: document.getElementById("title").value.trim(),
    comment: document.getElementById("comment").value.trim()
  };

  fetch('/submit-review', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(review)
  })
  .then(response => response.json())
  .then(() => {
    renderReview(review);  
    form.reset();           
  });
});

// Display a single review on the page
function renderReview(review) {
  const container = document.getElementById("reviewList");

  const div = document.createElement("div");
  div.className = "review-box";

  div.innerHTML = `
    <article>
      <div class="review-stars">${"★".repeat(review.rating)}</div>
      <h3>${review.title}</h3>
      <p>${review.comment}</p>
      <p><em>- ${review.name}, ${review.city}</em></p>
    </article>
    <hr>
  `;

  container.prepend(div);
}
