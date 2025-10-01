const apiKey = "thewdb"; // demo key
        let currentPage = 1;
        let currentQuery = "";

        // Fetch details (Promise)
        function fetchMovieDetails(id) {
            return new Promise((resolve, reject) => {
                const url = `https://www.omdbapi.com/?i=${id}&apikey=${apiKey}`;
                fetch(url)
                    .then(res => res.json())
                    .then(data => data.Response === "False" ? reject("Not found") : resolve(data))
                    .catch(err => reject(err));
            });
        }

        // Search movies (Async/Await)
        async function searchMovies(query, page = 1) {
            const url = `https://www.omdbapi.com/?s=${query}&apikey=${apiKey}&page=${page}`;
            try {
                const res = await fetch(url);
                const data = await res.json();
                if (data.Response === "False") {
                    document.getElementById("movies").innerHTML = `<p>${data.Error}</p>`;
                    return [];
                }
                return data.Search;
            } catch (err) {
                document.getElementById("movies").innerHTML = `<p>Error: ${err}</p>`;
                return [];
            }
        }

        // Render movies
        function renderMovies(movies) {
            const container = document.getElementById("movies");
            movies.forEach(movie => {
                const div = document.createElement("div");
                div.classList.add("movie-card");
                div.innerHTML = `
          <img src="${movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/150"}">
          <h3>${movie.Title}</h3>
          <p>${movie.Year}</p>
          <button onclick="showDetails('${movie.imdbID}')">Details</button>
          <button onclick="addToFavorites('${movie.imdbID}','${movie.Title}')">⭐ Favorite</button>
        `;
                container.appendChild(div);
            });
        }

        // Show details
        async function showDetails(id) {
            try {
                const movie = await fetchMovieDetails(id);
                document.getElementById("details").innerHTML = `
          <h2>${movie.Title} (${movie.Year})</h2>
          <p><b>Plot:</b> ${movie.Plot}</p>
          <p><b>Rating:</b> ${movie.imdbRating}</p>
          <img src="${movie.Poster}">
        `;
            } catch (err) {
                alert("Error: " + err);
            }
        }

        // Favorites
        function addToFavorites(id, title) {
            let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
            if (!favorites.some(f => f.id === id)) {
                favorites.push({ id, title });
                localStorage.setItem("favorites", JSON.stringify(favorites));
                loadFavorites();
            }
        }

        function loadFavorites() {
            let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
            const favDiv = document.getElementById("favorites");
            favDiv.innerHTML = "<h3>⭐ Favorites</h3>";
            favorites.forEach(f => {
                favDiv.innerHTML += `<p>${f.title}</p>`;
            });
        }

        // Search handler
        async function startSearch() {
            currentQuery = document.getElementById("searchInput").value;
            currentPage = 1;
            document.getElementById("movies").innerHTML = "";
            const movies = await searchMovies(currentQuery, currentPage);
            renderMovies(movies);
        }

        // Load more
        async function loadMore() {
            if (!currentQuery) return;
            currentPage++;
            const movies = await searchMovies(currentQuery, currentPage);
            renderMovies(movies);
        }

        loadFavorites();