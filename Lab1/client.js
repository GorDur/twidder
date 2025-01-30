displayView = function(){
    // the code required to display a view
};
window.onload = function(){
    document.body.innerHTML = document.getElementById("welcomeview").innerHTML;
};
validateLogin = function() {
    let email = document.getElementById("email");
    let password = document.getElementById("password");

    let regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (regex.test(email.value)) {
        console.log("Email format is correct");
    } else {
        console.log("Wrong email format");
    }
    
    if (password.value.length >= 8) {
        console.log("Password length is sufficient");
    } else {
        console.log("Password must be at least 8 characters long");
    }
    
    if (email.value.length > 0) {
        console.log("Email is provided");
    } else {
        console.log("Email cannot be empty");
    }
};
validateSignup = function() {
    let email2 = document.getElementById("email2");
    let password2 = document.getElementById("password2");
    let reppassword = document.getElementById("reppassword");
    let fname = document.getElementById("fname");
    let lname = document.getElementById("lname");
    let gender = document.getElementById("gender");
    let city = document.getElementById("city");
    let country = document.getElementById("country");

    let regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (regex.test(email2.value)) {
        console.log("Email format is correct");
    } else {
        console.log("Wrong email format");
    }
    
    if (password2.value.length >= 8) {
        console.log("Password length is sufficient");
    } else {
        console.log("Password must be at least 8 characters long");
    }
    
    if (email2.value.length > 0) {
        console.log("Email is provided");
    } else {
        console.log("Email is required");
    }
    
    if (password2.value === reppassword.value) {
        console.log("Passwords match");
    } else {
        console.log("Passwords do not match");
    }
    
    if (fname.value.length > 0) {
        console.log("First name is provided");
    } else {
        console.log("First name is required");
    }
    
    if (lname.value.length > 0) {
        console.log("Last name is provided");
    } else {
        console.log("Last name is required");
    }
    
    if (city.value.length > 0) {
        console.log("City is provided");
    } else {
        console.log("City is required");
    }
    
    if (country.value.length > 0) {
        console.log("Country is provided");
    } else {
        console.log("Country is required");
    }
    
    if (gender.value.length > 0) {
        console.log("Gender is provided");
    } else {
        console.log("Gender is required");
    }
};


