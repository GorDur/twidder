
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
    event.preventDefault();

    let password2 = document.getElementById("password2");
    let repassword = document.getElementById("repassword");

    let signUp_status = true;
    
    if (!email.value || !password2.value || !repassword.value || !fname.value || 
        !lname.value || !gender.value || !city.value || !country.value) {
        console.log("All fields are required!"); 
        signUp_status = false;
    }

    if (password2.value.length >= 8) {
        console.log("Password length is sufficient");
    } else {
        console.log("Password must be at least 8 characters long");
        signUp_status = false;
    }
    
    if (password2.value === repassword.value) {
        console.log("Passwords match");
    } else {
        console.log("Passwords do not match");
        signUp_status = false;
    }
    
    if (signUp_status) {
        let user = {
            'email': document.getElementById("email2").value,
            'password': password2.value,
            'firstname': document.getElementById("fname").value,
            'familyname': document.getElementById("lname").value,
            'gender': document.getElementById("gender").value,
            'city': document.getElementById("city").value,
            'country': document.getElementById("country").value
        };
        console.log(user);
        let response = serverstub.signUp(user);
        console.log(response.message);
    }
};

    




