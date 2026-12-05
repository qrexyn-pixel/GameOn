
const SUPABASE_URL =
  "https://kywtxaxtnrarqiowxttc.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_InpMkwuevsRQzqIoO3pwcQ_wJaFjQa7";

const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);


// ======================================
// GAME DISPLAY
// ======================================

let allGames = [];

function showEmpty(title, description) {
  const gameList = document.getElementById("gameList");

  gameList.innerHTML = "";

  const empty = document.createElement("div");
  empty.className = "empty";

  const heading = document.createElement("h3");
  heading.textContent = title;

  const paragraph = document.createElement("p");
  paragraph.textContent = description;

  empty.append(heading, paragraph);
  gameList.appendChild(empty);
}


function createGameCard(game) {
  const card = document.createElement("article");
  card.className = "game-card";

  if (game.cover_image) {
    try {
      const imageURL = new URL(game.cover_image);

      if (imageURL.protocol === "https:") {
        const image = document.createElement("img");

        image.className = "game-cover";
        image.src = imageURL.href;
        image.alt = game.game_name + " cover";
        image.loading = "lazy";

        image.onerror = () => image.remove();

        card.appendChild(image);
      }
    } catch (error) {
      console.warn("Invalid cover image:", error);
    }
  }

  const info = document.createElement("div");
  info.className = "game-info";

  const title = document.createElement("h3");
  title.textContent = game.game_name;

  const developer = document.createElement("p");
  developer.textContent =
    "Developer: " + game.developer;

  const genre = document.createElement("span");
  genre.className = "genre-tag";
  genre.textContent = game.genre || "Indie Game";

  const description = document.createElement("p");
  description.textContent = game.description;

  const link = document.createElement("a");

  try {
    const gameURL = new URL(game.game_link);

    if (gameURL.protocol !== "https:") {
      throw new Error("Invalid link");
    }

    link.href = gameURL.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "play-link";
    link.textContent = "View Game";

  } catch (error) {
    link.textContent = "Game link unavailable";
    link.className = "play-link";
  }

  info.append(title, developer, genre, description, link);
  card.appendChild(info);

  return card;
}


// ======================================
// DISPLAY APPROVED GAMES
// ======================================

function displayGames(games) {
  const gameList = document.getElementById("gameList");
  const status = document.getElementById("searchStatus");

  gameList.innerHTML = "";

  if (games.length === 0) {
    const searching =
      document.getElementById("searchInput").value.trim();

    if (searching) {
      showEmpty(
        "No games found.",
        "Try another game name, developer, or genre."
      );

      status.textContent = "No matching games found.";

    } else {
      showEmpty(
        "No games available yet.",
        "Be among the first to discover indie games on GameOn!"
      );

      status.textContent = "No games published yet.";
    }

    return;
  }

  games.forEach(game => {
    gameList.appendChild(createGameCard(game));
  });

  status.textContent =
    "Showing " + games.length +
    (games.length === 1 ? " game." : " games.");
}


// ======================================
// SEARCH
// ======================================

function searchGames() {
  const searchInput =
    document.getElementById("searchInput");

  const query = searchInput.value.trim().toLowerCase();

  const filtered = allGames.filter(game => {
    const text = [
      game.game_name,
      game.developer,
      game.description,
      game.genre
    ].join(" ").toLowerCase();

    return text.includes(query);
  });

  displayGames(filtered);
}


// ======================================
// LOAD GAMES FROM SUPABASE
// ======================================

async function loadGames() {
  try {
    const { data, error } = await db
      .from("games")
      .select(
        "id, game_name, developer, description, game_link, cover_image, genre"
      )
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (error) throw error;

    allGames = data || [];

    searchGames();

  } catch (error) {
    console.error("Game loading error:", error);

    showEmpty(
      "Unable to load games.",
      "Please try again later."
    );

    document.getElementById("searchStatus").textContent =
      "There was a problem loading games.";
  }
}


// ======================================
// SEARCH EVENT LISTENERS
// ======================================

const searchInput = document.getElementById("searchInput");

if (searchInput) {
  searchInput.addEventListener("input", searchGames);

  document.getElementById("clearSearch")
    .addEventListener("click", () => {
      searchInput.value = "";
      searchGames();
      searchInput.focus();
    });

  loadGames();
}


// ======================================
// MESSAGE DISPLAY
// ======================================

function showMessage(text, type) {
  const message = document.getElementById("message");

  message.textContent = text;
  message.className = type;
}


// ======================================
// SUBMIT GAME
// ======================================

const gameForm = document.getElementById("gameForm");

if (gameForm) {

  gameForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const button = document.getElementById("submitButton");

    const gameName =
      document.getElementById("gameName").value.trim();

    const developer =
      document.getElementById("developer").value.trim();

    const description =
      document.getElementById("description").value.trim();

    const gameLink =
      document.getElementById("gameLink").value.trim();

    const coverImage =
      document.getElementById("coverImage").value.trim();

    const genre =
      document.getElementById("genre").value;

    try {

      const gameURL = new URL(gameLink);

      if (gameURL.protocol !== "https:") {
        throw new Error("Game links must use HTTPS.");
      }

      if (coverImage) {
        const imageURL = new URL(coverImage);

        if (imageURL.protocol !== "https:") {
          throw new Error("Cover image links must use HTTPS.");
        }
      }

      if (!gameName || !developer || !description || !genre) {
        throw new Error("Please complete all required fields.");
      }

      button.disabled = true;
      button.textContent = "Submitting...";

      showMessage(
        "Sending your game submission...",
        "info"
      );

      const { error } = await db
        .from("games")
        .insert({
          game_name: gameName,
          developer: developer,
          description: description,
          game_link: gameURL.href,
          cover_image: coverImage || null,
          genre: genre,
          status: "pending"
        });

      if (error) throw error;

      showMessage(
        "Success! Your game has been submitted and is waiting for approval.",
        "success"
      );

      this.reset();

    } catch (error) {

      console.error("Submission error:", error);

      showMessage(
        "Submission failed: " + error.message,
        "error"
      );

    } finally {

      button.disabled = false;
      button.textContent = "Submit Game";

    }

  });

    }
        
