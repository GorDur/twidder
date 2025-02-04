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

    let response = serverstub.signIn(document.getElementById("email").value, password.value);
    if (response.success) {
        localStorage.setItem("token", response.data)
        displayView();
        openTab('home');
    } else {
        console.log(response.message)
        document.getElementById("login-label").innerHTML = response.message;
    }
};

validateSignup = function() {
    let password2 = document.getElementById("password2");
    let reppassword = document.getElementById("repassword");

    if (password2.value.length >= 8) {
        console.log("Password length is sufficient");
    } else {
        console.log("Password must be at least 8 characters long");
        document.getElementById("signup-label").innerHTML = "Password must be at least 8 characters long";
        return false;
    }

    if (password2.value === reppassword.value) {
        console.log("Passwords match");
    } else {
        console.log("Passwords do not match");
        document.getElementById("signup-label").innerHTML = "Passwords do not match";
        return false;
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
            console.log("All fields are required");
            document.getElementById("signup-label").innerHTML = "All fields are required";
            return false;
    }

    let response = serverstub.signUp(dataObject);
        console.log(response);
        if (response.success) {
            let signin = serverstub.signIn(dataObject.email, dataObject.password)
            if (signin.success) {
                localStorage.setItem("token", signin.data)
                displayView();
                openTab('home');
            }
        } else {
            document.getElementById("signup-label").innerHTML = response.message;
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

openTab = function(tabName) {
    // Hide all tab content
    document.querySelectorAll(".tab-content").forEach(tab => {
        tab.style.display = "none";
    });

    // Remove 'active' class from all tab buttons
    document.querySelectorAll(".tab-button").forEach(button => {
        button.classList.remove("active");
    });

    // Show the selected tab and mark it as active
    document.getElementById(tabName).style.display = "block";
    event.currentTarget.classList.add("active");
};

function changePassword() {
    let currentPassword = document.getElementById("current-password").value;
    let newPassword = document.getElementById("new-password").value;
    let repeatPassword = document.getElementById("repeat-new-password").value;
    let messageBox = document.getElementById("password-message");

    messageBox.style.color = "red"; // Default error color

    // Validate input
    if (newPassword.length < 8) {
        messageBox.textContent = "New password must be at least 8 characters long.";
        return;
    }
    if (newPassword !== repeatPassword) {
        messageBox.textContent = "Passwords do not match.";
        return;
    }
    if (currentPassword === newPassword) {
        messageBox.textContent = "New password must be different from the current password.";
        return;
    }

    let token = localStorage.getItem("token");
    let response = serverstub.changePassword(token, currentPassword, newPassword);

    messageBox.textContent = response.message;

    if (response.success) {
        messageBox.style.color = "green";
    }
}
