displayView = function() {
    // the code required to display a view
    let welcomeView = document.getElementById("welcomeview").innerHTML;
    document.getElementById("view").innerHTML = welcomeView;
};

window.onload = function() {
    displayView();
};

validateLogin = function() {
    let email = document.getElementById("email");
    let password = document.getElementById("password");

    let regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    let success = true;
    if (!regex.test(email.value)) {
        console.log("Email is not valid");
        success = false;
    }
    if (!password.value.length >= 8) {
        console.log("Password to short");
        success = false;
    }
    if (email.value.length === 0 || password.value.length === 0) {
        console.log("No field can be empty");
        success = false;
    }

    let message = success ? "Login valid" : "Login not valid";
    console.log(message);
};

validateSignUp = function() {
    let email = document.getElementById("email2");
    let password = document.getElementById("password2");
    let repassword = document.getElementById("repassword");
    let fname = document.getElementById("fname");
    let lname = document.getElementById("lname");
    let gender = document.getElementById("gender");
    let city = document.getElementById("city");
    let country = document.getElementById("country");

    let emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    let nameRegex = /^[\p{L}][\p{L}\p{M}\s.'-]*$/u;

    let success = true;
    if (!emailRegex.test(email.value)) {
        console.log("Email is not valid");
        success = false;
    }
    if (!password.value.length >= 8) {
        console.log("Password to short");
        success = false;
    }
    if (password.value != repassword.value) {
        console.log("Passwords not equal")
        success = false;
    }
    if (!nameRegex.test(fname)) {
        
    }

    let success = regex.test(email.value) && password.value.length >= 8 && email.value.length > 0
    && password.value === repassword.value && fname.value.length > 0 && lname.value.length > 0
    && city.value.length > 0 && country.value.length > 0 && gender.value != "";

    console.log(success);
};