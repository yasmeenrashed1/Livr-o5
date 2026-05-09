function registerUser() {
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;

    if (name && email && password) {
        const user = { name, email, password };
        localStorage.setItem(email, JSON.stringify(user));
        alert('Account created successfully!');
        window.location.href = 'login.html';
    } else {
        alert('Please fill all fields');
    }
}

function loginUser() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    const userData = localStorage.getItem(email);

    if (userData) {
        const user = JSON.parse(userData);
        if (user.password === password) {
            localStorage.setItem('currentUser', JSON.stringify(user));
            alert('Welcome back, ' + user.name + '!');
            window.location.href = 'home.html';
        } else {
            alert('Incorrect password. Please try again.');
        }
    } else {
        alert('No account found with this email. Please register first.');
    }
}

function checkLoginStatus() {
    const loggedInUser = localStorage.getItem('currentUser');
    const loginLink = document.querySelector('a[href="login.html"]');

    if (loggedInUser && loginLink) {
        const user = JSON.parse(loggedInUser);


        loginLink.innerHTML = `<i class="fa-solid fa-user"></i> ${user.name} (Logout)`;
        loginLink.href = "javascript:void(0);";


        loginLink.onclick = function (e) {
            e.preventDefault();
            localStorage.removeItem('currentUser');
            alert("Logged out successfully");
            window.location.href = 'home.html';
        };
    }
}

document.addEventListener('DOMContentLoaded', checkLoginStatus);

function searchBooks() {
    const searchInput = document.getElementById('searchInput');
    if (!searchInput) return;

    const query = searchInput.value.trim();
    const fileName = 'allbooks.html';

    if (!window.location.pathname.includes(fileName)) {
        if (query !== "") {
            window.location.href = fileName + '?search=' + encodeURIComponent(query);
        } else {
            window.location.href = fileName;
        }
    } else {
        executeFilter(query.toLowerCase());
    }
}


function executeFilter(query) {
    const books = document.querySelectorAll('.col-md-3');
    let found = false;

    if (query === "") {
        books.forEach(book => book.style.display = "block");
        found = true;
    } else {
        books.forEach(book => {
            const title = book.querySelector('.card-title').innerText.toLowerCase();
            if (title.includes(query)) {
                book.style.display = "block";
                found = true;
            } else {
                book.style.display = "none";
            }
        });
    }

    const noResults = document.getElementById('noResults');
    if (noResults) noResults.style.display = found ? 'none' : 'block';
}


document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get('search');
    const books = document.querySelectorAll('.col-md-3');

    if (searchQuery) {

        books.forEach(book => book.style.display = "none");

        const searchInput = document.getElementById('searchInput');
        if (searchInput) searchInput.value = searchQuery;


        executeFilter(searchQuery.toLowerCase().trim());
    } else {

        books.forEach(book => book.style.display = "block");
    }
});

function checkDownload(filePath) {
    const loggedInUser = localStorage.getItem('currentUser');

    if (loggedInUser) {

        const link = document.createElement('a');
        link.href = filePath;
        link.download = '';
        link.click();
    } else {

        alert("Sorry, you must be logged in to download books!");
        window.location.href = 'login.html';
    }
}
let selectedRating = 0;
const stars = document.querySelectorAll('.stars-rating i');
let reviews = JSON.parse(localStorage.getItem("reviews")) || [];

window.onload = function () {
    const loggedInUser = JSON.parse(localStorage.getItem('currentUser'));
    if (loggedInUser) {
        document.getElementById('reviewerNameInput').value = loggedInUser.name;
    }
    renderReviews();
};

stars.forEach(star => {
    star.addEventListener('click', () => {
        selectedRating = star.getAttribute('data-value');
        stars.forEach(s => {
            if (s.getAttribute('data-value') <= selectedRating) {
                s.classList.replace('fa-regular', 'fa-solid');
            } else {
                s.classList.replace('fa-solid', 'fa-regular');
            }
        });
    });
});

function renderReviews() {
    const feed = document.getElementById('reviewsFeed');
    if (!feed) return;
    feed.innerHTML = "";
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));

    reviews.forEach((review, index) => {
        const isOwner = currentUser && currentUser.email === review.email;
        const card = `
        <div class="col-md-4">
            <div class="review-card">
                <div class="card-actions">
                    ${isOwner ? `
                    <div class="dropdown">
                        <i class="fa-solid fa-ellipsis-vertical" data-bs-toggle="dropdown"></i>
                        <ul class="dropdown-menu">
                            <li><button class="dropdown-item" onclick="editReview(${index})">Edit</button></li>
                            <li><button class="dropdown-item text-danger" onclick="deleteReview(${index})">Delete</button></li>
                        </ul>
                    </div>` : ''}
                </div>
                <h5>${review.name}</h5>
                <span class="book-name">${review.book}</span>
                <div class="stars">
                    ${'<i class="fas fa-star"></i>'.repeat(review.rating)}
                    ${'<i class="far fa-star"></i>'.repeat(5 - review.rating)}
                </div>
                <p class="review-text">${review.text}</p>
            </div>
        </div>`;
        feed.insertAdjacentHTML('afterbegin', card);
    });
}

function addReview(e) {
    if (e) e.preventDefault();
    const loggedInUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!loggedInUser) {
        alert("Please login first!");
        return;
    }
    const book = document.getElementById('bookTitleInput').value;
    const text = document.getElementById('userReview').value;
    if (!book || !text || selectedRating == 0) {
        alert("Please fill all fields!");
        return;
    }
    reviews.push({
        name: loggedInUser.name,
        email: loggedInUser.email,
        book: book,
        text: text,
        rating: parseInt(selectedRating)
    });
    localStorage.setItem("reviews", JSON.stringify(reviews));
    renderReviews();
    document.getElementById('bookTitleInput').value = '';
    document.getElementById('userReview').value = '';
    selectedRating = 0;
    stars.forEach(s => s.classList.replace('fa-solid', 'fa-regular'));
}

function deleteReview(index) {
    reviews.splice(index, 1);
    localStorage.setItem("reviews", JSON.stringify(reviews));
    renderReviews();
}

function editReview(index) {
    const review = reviews[index];
    document.getElementById('bookTitleInput').value = review.book;
    document.getElementById('userReview').value = review.text;
    selectedRating = review.rating;
    reviews.splice(index, 1);
    renderReviews();
}