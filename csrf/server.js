const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const csrf = require('csurf');

const app = express();
const port = 3000;

const csrfProtection = csrf({ cookie: true });
app.use(cookieParser());

app.use(express.urlencoded({ extended: true }));
app.use(session({
    secret: 'test',
    resave: true,
    saveUninitialized: true,
    cookie: {
        httpOnly: true
    }
}));
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    if (req.session.isValid) {
        res.send(`<h1>Ваша електронна адреса: ${req.session.email}</h1>`)
    }
    else  {
        res.send(`
            <form action="/login" method="POST">
              <label for="email">Ваша електронна адреса:</label>
              <input type="email" name="email" required />
              <button type="submit">Зареєструватися електронну адресу</button>
            </form>
          `);
    }
});

app.post('/login', (req, res) => {
    req.session.isValid = true;
    req.session.email = req.body.email;
    res.redirect('/');
});

// app.get('/change-email', (req, res) => {
//     if (req.session.isValid) {
//         res.send(`
//             <form action="/change-email" method="POST">
//               <label for="email">Ваша нова електронна адреса:</label>
//               <input type="email" name="email" required />
//               <button type="submit">Змінити електронну адресу</button>
//             </form>
//           `);
//     }
//     else {
//         res.redirect('/');
//     }
// });

// app.post('/change-email', (req, res) => {
//     if (!req.session.isValid) {
//         res.redirect('/');
//         return;
//     }
//     const newEmail = req.body.email;
//     req.session.email = newEmail;
//     console.log(`Зміна електронної адреси на: ${newEmail}`);
//     res.redirect('/');
// });


app.get('/change-email', (req, res) => {
    if (req.session.isValid) {
        res.send(`
            <form action="/change-email" method="POST">
              <label for="email">Ваша нова електронна адреса:</label>
              <input type="email" name="email" required />
                <input type="hidden" name="_csrf" value="${req.csrfToken()}" />
              <button type="submit">Змінити електронну адресу</button>
            </form>
          `);
    }
    else {
        res.redirect('/');
    }
});

app.post('/change-email', csrfProtection, (req, res) => {
    if (!req.session.isValid) {
        res.redirect('/');
        return;
    }
    const newEmail = req.body.email;
    console.log(`Зміна електронної адреси на: ${newEmail}`);
    res.redirect('/');
});

app.listen(port, () => {
    console.log(`Сервер запущено на порту ${port}`);
});
