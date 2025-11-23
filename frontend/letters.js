const API_BASE = "http://localhost:5000/api/notes";
const container = document.getElementById("lettersContainer");

async function loadLetters() {
  const res = await fetch(API_BASE);
  let notes = await res.json();

  // Only show letters (notes tagged as letters)
  notes = notes.filter(n => n.isLetter === true);

  placeLetters(notes);
}

function placeLetters(notes) {
  container.innerHTML = "";

  notes.forEach((note, i) => {
    const letter = document.createElement("div");
    letter.className = "letter";

    // Envelope graphic
    const img = document.createElement("img");
    img.src = "assets/envelope.png";

    // Title written on the envelope
    const title = document.createElement("div");
    title.className = "letter-title";
    title.textContent = note.title || "Untitled";

    // Organic scattered placement
    const x = 120 + (Math.random() * 900);
    const y = 160 + (Math.random() * 420);
    const rot = (Math.random() * 10 - 5);

    letter.style.left = x + "px";
    letter.style.top = y + "px";
    letter.style.transform = `rotate(${rot}deg)`;

    letter.onclick = () => {
      window.location.href = `index.html?id=${note._id}`;
    };

    letter.appendChild(img);
    letter.appendChild(title);
    container.appendChild(letter);
  });
}

function goHome() {
  window.location.href = "garden.html";
}

loadLetters();
