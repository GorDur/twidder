displayView = function() {
    if (localStorage.getItem("token") === null) {
        document.body.innerHTML = document.getElementById("welcomeview").innerHTML;
    } else {
        document.body.innerHTML = document.getElementById("profileview").innerHTML;
    }
};

window.onload = function() {
    displayView();
};

validateLogin = function() {
    let password = document.getElementById("password");
    let errorMsg = document.getElementById("login-error");
    
    let success = true;
    if (!document.getElementById("email").value) {
        success = false;
    }
    if (password.value.length >= 8) {
        console.log("Password length is sufficient");
    } else {
        console.log("Password must be at least 8 characters long");
        success = false;
    }

    if (success) {
        let response = serverstub.signIn(document.getElementById("email").value, password.value);
        console.log(response);
        if (response.success) {
            localStorage.setItem("token", response.data)
            errorMsg.style.display = "none";
            displayView();
        } else {
            errorMsg.textContent = response.message; // Show the error message from server
            errorMsg.style.display = "block";
            console.log(response.message)
        }
    }
};

validateSignup = function() {
    let password2 = document.getElementById("password2");
    let reppassword = document.getElementById("repassword");

    let success = true;
    if (password2.value.length >= 8) {
        console.log("Password length is sufficient");
    } else {
        console.log("Password must be at least 8 characters long");
        success = false;
    }
    
    if (password2.value === reppassword.value) {
        console.log("Passwords match");
    } else {
        console.log("Passwords do not match");
        success = false;
    }

    let dataObject = {
        "email": document.getElementById("email2").value,
        "password": password2.value,
        "firstname": document.getElementById("fname").value,
        "familyname": document.getElementById("lname").value,
        "gender": document.getElementById("gender").value,
        "city": document.getElementById("city").value,
        "country": document.getElementById("country").value
    };

    if (!dataObject.city.length > 0 || !dataObject.firstname.length > 0 || !dataObject.familyname.length > 0
        || !dataObject.gender.length > 0 || !dataObject.city.length > 0 || !dataObject.country.length > 0) {
            success = false;
            console.log("All fields are required");
    }

    if (success) {
        let response = serverstub.signUp(dataObject);
        console.log(response);

        if (response.success) {
            let signin = serverstub.signIn(dataObject.email, dataObject.password)
            if (signin.success) {
                localStorage.setItem("token", signin.data)
                displayView();
            }
        }
    }
}

logOut = function() {
    let response = serverstub.signOut(localStorage.getItem("token"));
    console.log(response);
    if (response.success) {
        localStorage.removeItem("token");
        displayView();
    }
}
