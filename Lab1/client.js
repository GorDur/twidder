displayView = function(){
    // the code required to display a view
};
window.onload = function(){
    document.body.innerHTML = document.getElementById("welcomeview").innerHTML;
};
validateLogin = function() {
    let password = document.getElementById("password");
    
    if (password.value.length >= 8) {
        console.log("Password length is sufficient");
    } else {
        console.log("Password must be at least 8 characters long");
    }
};

validateSignup = function() {
    let password2 = document.getElementById("password2");
    let reppassword = document.getElementById("reppassword");

    if (password2.value.length >= 8) {
        console.log("Password length is sufficient");
    } else {
        console.log("Password must be at least 8 characters long");
    }
    
    if (password2.value === reppassword.value) {
        console.log("Passwords match");
    } else {
        console.log("Passwords do not match");
    }
};


