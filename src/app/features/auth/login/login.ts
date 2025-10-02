import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { LoginRequest } from '../../../core/models/auth.model';

interface LoginData {
  email: string;
  password: string;
}

@Component({
  selector: 'app-login',
  imports: [FormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private router = inject(Router);
  private authService = inject(AuthService);

  loginData: LoginData = {
    email: '',
    password: '',
  };

  showPassword = false;
  rememberMe = false;
  isLoading = false;
  errorMessage = '';

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  onLogin() {
    if (this.isLoading) return;

    this.isLoading = true;
    this.errorMessage = '';

    const loginRequest: LoginRequest = {
      email: this.loginData.email,
      password: this.loginData.password,
    };

    this.authService.login(loginRequest).subscribe({
      next: (response) => {
        console.log('Login successful', response);
        this.isLoading = false;
        // Navigate to user's profile page
        const username = response.user.username;
        this.router.navigate(['/dashboard', username]);
      },
      error: (error) => {
        console.error('Login failed', error);

        // Extract error message from API response
        let errorMsg = 'Login failed. Please try again later.';

        if (error.error && error.error.error) {
          // API returns { error: "Invalid email or password" }
          errorMsg = error.error.error;
        } else if (error.error && typeof error.error === 'string') {
          // API returns simple string error
          errorMsg = error.error;
        } else if (error.status === 401) {
          errorMsg = 'Invalid email or password. Please try again.';
        } else if (error.status === 0) {
          errorMsg = 'Unable to connect to server. Please check your connection.';
        }

        this.errorMessage = errorMsg;
        this.isLoading = false;
      },
    });
  }

  onSignInWithX() {
    // TODO: Implement X (Twitter) OAuth integration
    console.log('Sign in with X clicked');
    // Example: Redirect to OAuth provider or open popup
    // window.location.href = '/auth/twitter';
  }

  onSignInWithGoogle() {
    // TODO: Implement Google OAuth integration
    console.log('Sign in with Google clicked');
    // Example: Redirect to OAuth provider or open popup
    // window.location.href = '/auth/google';
  }

  onForgotPassword() {
    // Navigate to forgot password page or show modal
    console.log('Forgot password clicked');
  }

  navigateToSignup() {
    this.router.navigate(['/signup']);
  }
}
