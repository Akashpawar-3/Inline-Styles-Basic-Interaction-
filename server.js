const express = require("express");
const session = require("express-session");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;


app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));


app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(
  session({
    secret: "task2-Inline Styles,Basic Interaction and Server-Side Validation-secret-key",
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 1000 * 60 * 30 }, 
  })
);


let registrations = [];

function validateRegistration(data) {
  const errors = {};
  const { username, email, password, confirmPassword, age, phone, bio, terms } = data;


  if (!username || username.trim().length < 3 || username.trim().length > 20) {
    errors.username = "Username must be between 3 and 20 characters.";
  } else if (!/^[a-zA-Z0-9_]+$/.test(username.trim())) {
    errors.username = "Username can only contain letters, numbers, and underscores.";
  }

 
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email.trim())) {
    errors.email = "Please provide a valid email address.";
  }

  if (!password || password.length < 8) {
    errors.password = "Password must be at least 8 characters long.";
  } else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    errors.password = "Password must contain at least one letter and one number.";
  }

  if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match.";
  }

 
  const ageNum = Number(age);
  if (!age || Number.isNaN(ageNum) || ageNum < 13 || ageNum > 120) {
    errors.age = "Age must be a number between 13 and 120.";
  }

 
  if (phone && phone.trim() !== "" && !/^[0-9+\-\s()]{7,15}$/.test(phone.trim())) {
    errors.phone = "Please provide a valid phone number, or leave this field blank.";
  }

  
  if (bio && bio.length > 200) {
    errors.bio = "Bio must be 200 characters or fewer.";
  }

  
  if (terms !== "on") {
    errors.terms = "You must accept the Terms & Conditions to continue.";
  }

  return { isValid: Object.keys(errors).length === 0, errors };
}


app.get("/", (req, res) => {
  res.render("index", {
    title: "Register",
    errors: {},
    old: {}, 
  });
});


app.post("/register", (req, res) => {
  const { username, email, password, confirmPassword, age, phone, bio, gender, newsletter, terms } = req.body;

  const { isValid, errors } = validateRegistration(req.body);

  if (!isValid) {
    
    return res.status(400).render("index", {
      title: "Register",
      errors,
      old: { username, email, age, phone, bio, gender, newsletter },
    });
  }

 
  const record = {
    id: registrations.length + 1,
    username: username.trim(),
    email: email.trim().toLowerCase(),
    age: Number(age),
    phone: phone ? phone.trim() : null,
    bio: bio ? bio.trim() : null,
    gender: gender || "Not specified",
    newsletter: newsletter === "on",
    registeredAt: new Date().toLocaleString(),
  };

 
  registrations.push(record);

 
  req.session.lastRegistration = record;

  res.render("success", { title: "Registration Successful", entry: record });
});


app.get("/registrations", (req, res) => {
  res.render("registrations", { title: "Temporary Storage", registrations });
});


app.post("/registrations/clear", (req, res) => {
  registrations = [];
  req.session.lastRegistration = null;
  res.redirect("/registrations");
});


app.get("/api/registrations", (req, res) => {
  res.json(registrations);
});


app.use((req, res) => {
  res.status(404).render("404", { title: "Page Not Found" });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
