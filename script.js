// Nama key untuk localStorage
const STORAGE_KEY = 'BOOKSHELF_APPS';
let books = [];
let isSearchMode = false;

// --- Fungsi Helper untuk LocalStorage, Find, dan Object tetap sama ---
function isStorageExist() { return typeof (Storage) !== undefined; }
function saveData() {
    if (isStorageExist()) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
        document.dispatchEvent(new Event('ondatasaved'));
    }
}
function loadDataFromStorage() {
    const serializedData = localStorage.getItem(STORAGE_KEY);
    let data = JSON.parse(serializedData);
    if (data !== null) { books = data; }
    document.dispatchEvent(new Event('ondataloaded'));
}
function findBook(bookId) {
    for (const bookItem of books) { if (bookItem.id === bookId) { return bookItem; } } return null;
}
function findBookIndex(bookId) {
    for (const index in books) { if (books[index].id === bookId) { return index; } } return -1;
}
function generateBookObject(title, author, year, isComplete) {
    return { id: +new Date(), title, author, year: parseInt(year), isComplete };
}

// --- Fungsi CRUD dan Logic ---

function addBook() {
    const title = document.getElementById('inputBookTitle').value;
    const author = document.getElementById('inputBookAuthor').value;
    const year = document.getElementById('inputBookYear').value;
    const isComplete = document.getElementById('inputBookIsComplete').checked;

    const bookObject = generateBookObject(title, author, year, isComplete);
    books.push(bookObject);

    document.dispatchEvent(new Event('render-book'));
    saveData();
    
    document.getElementById('inputBook').reset();
    alert(`Buku "${title}" berhasil ditambahkan!`);
}

/**
 * REVISI FUNGSI makeBook:
 * Mengubah data-testid tombol pindah rak menjadi "bookItemIsCompleteButton" sesuai permintaan terbaru.
 */
function makeBook(bookObject) {
    // Judul: data-testid="bookItemTitle"
    const textTitle = document.createElement('h3');
    textTitle.innerText = bookObject.title;
    textTitle.setAttribute('data-testid', 'bookItemTitle');

    // Penulis: data-testid="bookItemAuthor"
    const textAuthor = document.createElement('p');
    textAuthor.innerText = `Penulis: ${bookObject.author}`;
    textAuthor.setAttribute('data-testid', 'bookItemAuthor');

    // Tahun: data-testid="bookItemYear"
    const textYear = document.createElement('p');
    textYear.innerText = `Tahun: ${bookObject.year}`;
    textYear.setAttribute('data-testid', 'bookItemYear');

    const textContainer = document.createElement('div');
    textContainer.classList.add('book_info');
    textContainer.append(textTitle, textAuthor, textYear);

    // PEMBUNGKUS UTAMA: data-testid="bookItem" dan data-bookid
    const container = document.createElement('div');
    container.classList.add('book_item');
    container.append(textContainer);
    
    container.setAttribute('data-testid', 'bookItem');
    container.setAttribute('data-bookid', bookObject.id); // Persyaratan ID kustom

    const actionContainer = document.createElement('div');
    actionContainer.classList.add('action');

    // Tombol Pindah Rak
    const moveButton = document.createElement('button');
    moveButton.classList.add('green');
    moveButton.innerText = bookObject.isComplete ? 'Belum Selesai Dibaca' : 'Selesai Dibaca';
    
    // 🔥 PERUBAHAN INTI: Menggunakan data-testid="bookItemIsCompleteButton" sesuai permintaan reviewer terbaru
    moveButton.setAttribute('data-testid', 'bookItemIsCompleteButton'); 

    moveButton.addEventListener('click', function () {
        moveBookToShelf(bookObject.id);
    });

    // Tombol Hapus
    const deleteButton = document.createElement('button');
    deleteButton.classList.add('red');
    deleteButton.innerText = 'Hapus';
    // data-testid="bookItemDeleteButton"
    deleteButton.setAttribute('data-testid', 'bookItemDeleteButton'); 
    
    deleteButton.addEventListener('click', function () {
        deleteBook(bookObject.id, bookObject.title);
    });

    actionContainer.append(moveButton, deleteButton);
    container.append(actionContainer);

    return container;
}

function moveBookToShelf(bookId) {
    const bookTarget = findBook(bookId);
    if (bookTarget == null) return;
    bookTarget.isComplete = !bookTarget.isComplete;
    alert(`Buku "${bookTarget.title}" dipindahkan.`);
    document.dispatchEvent(new Event('render-book'));
    saveData();
}

function deleteBook(bookId, title) {
    if (confirm(`Apakah Anda yakin ingin menghapus buku "${title}"?`)) {
        const bookTargetIndex = findBookIndex(bookId);
        if (bookTargetIndex === -1) return;
        books.splice(bookTargetIndex, 1);
        alert(`Buku "${title}" berhasil dihapus.`);
        document.dispatchEvent(new Event('render-book'));
        saveData();
    }
}

function searchBooks() {
    const searchTitle = document.getElementById('searchBookTitle').value.toLowerCase();
    
    if (searchTitle === '') {
        isSearchMode = false;
        document.dispatchEvent(new Event('render-book'));
        return;
    }

    isSearchMode = true;
    const filteredBooks = books.filter(book => book.title.toLowerCase().includes(searchTitle));
    renderBooksToShelf(filteredBooks);
}

function renderBooksToShelf(bookList = books) {
    const incompleteBookshelfList = document.getElementById('incompleteBookshelfList');
    const completeBookshelfList = document.getElementById('completeBookshelfList');

    incompleteBookshelfList.innerHTML = '';
    completeBookshelfList.innerHTML = '';

    const booksToRender = isSearchMode ? bookList : books;

    for (const bookItem of booksToRender) {
        const bookElement = makeBook(bookItem);
        
        if (bookItem.isComplete) {
            completeBookshelfList.append(bookElement);
        } else {
            incompleteBookshelfList.append(bookElement);
        }
    }
}

function updateSubmitButtonText() {
    const isCompleteCheckbox = document.getElementById('inputBookIsComplete');
    const submitButtonSpan = document.querySelector('#bookSubmit span');
    
    isCompleteCheckbox.addEventListener('change', function() {
        submitButtonSpan.innerText = isCompleteCheckbox.checked ? '(Selesai Dibaca)' : '(Belum Selesai Dibaca)';
    });
}

// --- Event Listeners ---
document.addEventListener('DOMContentLoaded', function () {
    // Form Input
    document.getElementById('inputBook').addEventListener('submit', function (event) {
        event.preventDefault();
        addBook();
    });
    
    // Form Search
    const searchForm = document.getElementById('searchBook');
    searchForm.addEventListener('submit', function (event) {
        event.preventDefault();
        searchBooks();
    });
    
    // Pencarian real-time
    document.getElementById('searchBookTitle').addEventListener('keyup', searchBooks);
    
    if (isStorageExist()) {
        loadDataFromStorage();
    }
    
    updateSubmitButtonText();
});

document.addEventListener('render-book', function () {
    renderBooksToShelf();
});

document.addEventListener('ondataloaded', function () {
    renderBooksToShelf();
});