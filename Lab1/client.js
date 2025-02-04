displayView = function() {
    if (localStorage.getItem("token") === null) {
        document.body.innerHTML = document.getElementById("welcomeview").innerHTML;
    } else {
        document.body.innerHTML = document.getElementById("profileview").innerHTML;
    }

    setTimeout(() => openTab('home', null), 0);
};

window.onload = function() {
    displayView();
};

validateLogin = function() {
    let password = document.getElementById("password");
    let errorMsg = document.getElementById("login-error");
    
    errorMsg.style.color = "red";
    errorMsg.textContent = "";

    let response = serverstub.signIn(document.getElementById("email").value, password.value);
    console.log(response);
    if (response.success) {
        localStorage.setItem("token", response.data)
        localStorage.setItem("tokenToEmail", JSON.stringify({ [token]: dataObject.email}));
        displayView();
    } else {
        console.log(response.message)
        errorMsg.textContent = response.message;
    }
};

validateSignup = function() {
    let password2 = document.getElementById("password2");
    let reppassword = document.getElementById("repassword");
    let errorMsg = document.getElementById("signup-error");

    let success = true;
    errorMsg.style.color = "red";
    errorMsg.textContent = "";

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
            errorMsg.textContent = ("All fields are required.");
    }

    if (password2.value.length < 8) {
        errorMsg.textContent = ("Password must be at least 8 characters long.");
        success = false;
    }
    
    if (password2.value !== reppassword.value) {
        errorMsg.textContent = ("Passwords do not match.");
        success = false;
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
};

logOut = function() {
    let response = serverstub.signOut(localStorage.getItem("token"));
    console.log(response);
    if (response.success) {
        localStorage.removeItem("token");
        displayView();
    }
};

openTab = function(tabName, event=null) {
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
    
    // Mark the clicked tab button as active
    if (event) {
        event.currentTarget.classList.add("active");
    } else {
        // If called without event (page load), manually activate the Home tab button
        let homeTabButton = document.querySelector(".tab-button:first-child"); // First tab button
        if (homeTabButton) {
            homeTabButton.classList.add("active");
        }
    }
    
};

changePassword = function() {
    let currentPassword = document.getElementById("current-password").value;
    let newPassword = document.getElementById("new-password").value;
    let repeatPassword = document.getElementById("repeat-new-password").value;
    let messageBox = document.getElementById("password-message");

    messageBox.style.color = "red";
    messageBox.textContent = "";

    let token = localStorage.getItem("token");
    let userEmail = serverstub.getUserDataByToken(token).data.email;
    let userPassword = JSON.parse(localStorage.getItem("users"))[userEmail].password;

    // Validate input
    if (currentPassword !== userPassword) {
        messageBox.textContent = "Incorrect current password.";
        return;
    }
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

    
    let response = serverstub.changePassword(token, currentPassword, newPassword);

    messageBox.textContent = response.message;

    if (response.success) {
        messageBox.style.color = "green";
    }
}

