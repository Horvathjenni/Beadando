import React, { createContext, useContext, useMemo, useState } from 'react';
import './App.css';
import { title } from 'process';
import { BrowserRouter, Route, Routes, useNavigate, useParams } from 'react-router-dom';

//A) Context Deklaráció: Hozz létre egy LibraryContext nevű Context objektumot a React importok után. 

const LibraryContext = createContext<any>(null)

// B) Provider Deklaráció: Hozd létre a LibraryProvider funkcionális komponenst, amely paraméterként fogadja a children prop-ot.

const LibraryProvider=({children}: {children:React.ReactNode})=>{

  //books Állapot: Hozz létre egy állapotot a LibraryProvider-ben books néven, amely a könyvek tömbjét tárolja. Kezdőérték legyen egy előre definiált tömb
  const [books,setBooks]=useState([
      { title: "1984", author: "George Orwell", year: 1949, genre: "Disztópia", pages: 328, read: true }, 

      { title: "A Gyűrűk Ura", author: "J.R.R. Tolkien", year: 1954, genre: "Fantasy", pages: 1178, read: false }, 

      { title: "Harry Potter és a bölcsek köve", author: "J.K. Rowling", year: 1997, genre: "Fantasy", pages: 223, read: true }, 

      { title: "A Kőszívű Ember Fiai", author: "Jókai Mór", year: 1869, genre: "Történelmi", pages: 592, read: false }, 

      { title: "Egri Csillagok", author: "Gárdonyi Géza", year: 1901, genre: "Történelmi", pages: 458, read: true }, 

      { title: "Az Arany Ember", author: "Jókai Mór", year: 1873, genre: "Kaland", pages: 384, read: false }, 

      { title: "Pál utcai fiúk", author: "Molnár Ferenc", year: 1906, genre: "Ifjúsági", pages: 232, read: true }, 

      { title: "Lúdas Matyi", author: "Fazekas Mihály", year: 1817, genre: "Verses regény", pages: 124, read: false }, 

      { title: "A Tanú", author: "Bacsó Péter", year: 1969, genre: "Szatíra", pages: 156, read: true }, 

      { title: "Fahrenheit 451", author: "Ray Bradbury", year: 1953, genre: "Sci-fi", pages: 194, read: false } 
])
//)B,  searchTerm Állapot: Hozz létre egy string állapotot searchTerm néven a keresési kifejezés tárolására (kezdőérték: üres string
const [searchTerm, setSearchTerm]=useState("");

//C, sortBy Állapot: Hozz létre egy állapotot sortBy néven, amely tárolja a rendezési szempontot (kezdőérték: "title"). Lehetséges értékek: "title", "author", "year"
const [sortBy,setSortBy]=useState<"title" | "author" | "year">("title")

//D) Context Érték: Hozd létre a contextValue objektumot, amely tartalmazza a books, searchTerm és sortBy állapotokat, valamint a frissítő függvényeiket 
// (setBooks, setSearchTerm, setSortBy).


 //addBook Függvény: Írj egy addBook függvényt, amely paraméterként fogad egy új könyv objektumot és hozzáadja a books tömbhöz.
 const addBook=(newBook:{
  title:string;
  author:string;
  year:number;
  genre:string;
  pages:number;
  read:boolean;

 })=>{
  setBooks(prevBooks=>[...prevBooks,newBook])
 };

 // B) deleteBook Függvény: Írj egy deleteBook függvényt, amely paraméterként fogad egy könyv címet (title) és eltávolítja azt a books tömbből.

 const deleteBook=(title:string)=>{
  setBooks(prevBooks=>prevBooks.filter(book=>book.title!==title))
 }

 //Szűrt Lista: Készíts egy useMemo Hook-ot, amely a searchTerm alapján szűri a books tömböt (cím vagy szerző alapján).

 const filteredBooks = useMemo(() => {
  const filtered = books.filter(
    book =>
      book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // rendezés a sortBy szerint
  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "title") return a.title.localeCompare(b.title);
    if (sortBy === "author") return a.author.localeCompare(b.author);
    if (sortBy === "year") return a.year - b.year;
    return 0;
  });

  return sorted;
}, [books, searchTerm, sortBy]);

 //E) Rendezett Lista: Bővítsd a useMemo-t, hogy a szűrés után rendezze is az eredményt a sortBy állapot szerint.



const contextValue={
  books,
  searchTerm,
  sortBy,
  setBooks,
  setSearchTerm,
  setSortBy,
  addBook,
  deleteBook,
  filteredBooks,

  

}



  return(
    
    <LibraryContext.Provider value={contextValue}>
      

      {children}
    </LibraryContext.Provider>
  )
}

//D) Custom Hook Alapja: Írj egy useLibrary nevű Custom Hook-ot, amely meghívja a useContext(LibraryContext) hívást. 
// Ez a Hook feleljen a hiba dobásáért, ha nem a Provider hatókörén belül használják.

const useLibrary=()=>{
  const hiba = useContext(LibraryContext);
  if(!hiba){
    throw new Error("Hiba! 'useLibary' a provider hatáskörén belül kell használni")
  }
  return hiba;
}

//// B) Kereső Komponens: Hozz létre egy SearchBar komponenst. Ennek kizárólag a useLibrary Hook-ot kell használnia a searchTerm és setSearchTerm eléréséhez. 
// Jelenítsen meg egy input mezőt a kereséshez. 
const SearhBar=()=>{
  const {searchTerm,setSearchTerm}=useLibrary();
  return(
    <input className='search-bar' type="text" 
    placeholder="könyv keresés"
    value={searchTerm}
    onChange={e =>setSearchTerm(e.target.value)}
    />
   
  )

}


 //C) Rendezés Komponens: Hozz létre egy SortControls komponenst, amely radio button-okat vagy select mezőt tartalmaz a sortBy értékének beállítására.

 const SortControls=()=>{
  const {sortBy,setSortBy}=useLibrary();
  return(
    <div>
      <label>Rendezés:</label>
      <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
        <option value="title">Cím szerint</option>
        <option value="author">Szerző szerint</option>
        <option value="year">év szerint</option>
      </select>
    </div>
  )
 }

 //// D) Könyvlista Komponens: Hozz létre egy BookList komponenst, amely a useLibrary Hook-kal éri el a filteredBooks 
 // tömböt és megjeleníti a könyveket. (1 pont) 

 const BookList = () => {
  const { filteredBooks } = useLibrary();

  return (
    <div className='book-list'>
      {filteredBooks.map((book: Book) => (
        <BookItem key={book.title} book={book} />
      ))}
    </div>
  );
};
 

  // E) Könyv Elem Komponens: Készíts egy BookItem komponenst, amely egyetlen könyvet jelenít meg. 
 // Tartalmazzon gombot a törléshez és az olvasott státusz váltásához


 interface Book{
  title:string;
  author:string;
  year:number;
  genre:string;
  pages:number;
  read:boolean;
 }

const BookItem = ({ book }: { book: Book }) => {
  const navigate = useNavigate();
  const { deleteBook } = useLibrary();

  return (
    <div className='book-card'>
      <div onClick={() => navigate(`/book/${book.title}`)}>
        <h3>{book.title}</h3>
        <p>Szerző: {book.author}</p>
      </div>
      <button className='deleteButton' onClick={() => deleteBook(book.title)}>Törlés</button>
    </div>
  );
};



const BookDetail = () => {
  const { title } = useParams(); // URL-ből a könyv címe
  const { books } = useLibrary(); // Contextből a könyvek
  const navigate = useNavigate();

  const book = books.find((b: Book) => b.title === title);

  if (!book) return <div>Könyv nem található</div>;

  return (
    <div className='book-detail'>
      <h2>{book.title}</h2>
      <p>Szerző: {book.author}</p>
      <p>Év: {book.year}</p>
      <p>Műfaj: {book.genre}</p>
      <p>Oldalak: {book.pages}</p>
      <p>Olvasott: {book.read ? "Igen" : "Nem"}</p>
      <button className='visszaButton' onClick={() => navigate(-1)}>Vissza</button>
    </div>
  );
};

 // D) Állítsd be egy új <Route path="/book/:title" />-t, 
 // amely egy könyv részletes nézetét jeleníti meg. 



function App() {
  return (
    <LibraryProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              <div className='app-container'>
                <h1>Könyvtár</h1>
                <SearhBar />
                <SortControls />
                <BookList />
              </div>
            }
          />

          <Route path="/book/:title" element={<BookDetail />} />
        </Routes>
      </BrowserRouter>
    </LibraryProvider>
  );
}

export default App;
