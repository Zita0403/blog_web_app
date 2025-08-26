import express from "express";
import bodyParser from "body-parser";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "public", "data", "uploads"));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname)); // pl. 172345342345.jpg
  }
});
const upload = multer({ storage });

const app = express();
const port = 3000;

app.use(express.static("public"));

app.use(bodyParser.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  function truncateText(text, maxLength = 140) {
    if (!text || text.length <= maxLength) return text;
    const trimmed = text.slice(0, maxLength + 1);
    const lastSpace = trimmed.lastIndexOf(" ");
    return trimmed.slice(0, lastSpace > 0 ? lastSpace : maxLength);
  }
  res.render("index.ejs", {
    recipes,
    truncateText
  });
});

app.get("/login", (req, res) => {
  res.render("login.ejs");
});

app.post("/subscribe", (req, res) => {
  const email = req.body.email;
  console.log("Új feliratkozás:", email);
  res.redirect("/"); 
});

app.get("/recipe", (req, res) => {
  res.render("recipe.ejs", {recipes});
});

app.post('/submit', upload.single('image'), (req, res) => {
  const recipeTitle = req.body.title;
  const recipeDescription = req.body.description;
  const uploadedImg = req.file;


  console.log(recipeTitle);
  console.log(recipeDescription);
  console.log(uploadedImg);
  
  const newRecipe = {
    id: Date.now(),
    title: recipeTitle,
    description: recipeDescription,
    imgPath: uploadedImg ? `/data/uploads/${uploadedImg.filename}` : null,
    date: new Date().toLocaleString("hu-HU")
  };

  recipes.push(newRecipe);

  res.redirect("/recipe");
});

app.get("/edit/:id", (req, res) => {
  const recipeId = Number(req.params.id);
  const recipe = recipes.find(r => r.id === recipeId);
  if (!recipe) return res.status(404).send("Recept nem található.");
  res.render("edit.ejs", { recipe });
});

app.post("/edit/:id", (req, res) => {
  const recipeId = Number(req.params.id);
  const recipe = recipes.find(r => r.id === recipeId);
  if (!recipe) return res.status(404).send("Recept nem található.");

  recipe.title = req.body.title;
  recipe.description = req.body.description;
  recipe.date = new Date().toLocaleString("hu-HU");

  res.redirect("/");
});

app.post("/delete/:id", (req, res) => {
  const recipeId = Number(req.params.id);
  recipes = recipes.filter(r => r.id !== recipeId);
  res.redirect("/");
});

let recipes = [];

app.listen( port,() => {
    console.log(`Server listening on port ${port}`);
    
});