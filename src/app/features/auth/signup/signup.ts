import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { RegisterRequest } from '../../../core/models/auth.model';

interface SignupData {
  displayName: string;
  email: string;
  username: string;
  password: string;
  bio: string;
}

@Component({
  selector: 'app-signup',
  imports: [FormsModule, CommonModule],
  templateUrl: './signup.html',
  styleUrl: './signup.scss',
})
export class Signup {
  private router = inject(Router);
  private authService = inject(AuthService);
  private userService = inject(UserService);

  signupData: SignupData = {
    displayName: '',
    email: '',
    username: '',
    password: '',
    bio: '',
  };

  showPassword = false;
  agreedToTerms = false;
  subscribeNewsletter = false;
  isLoading = false;
  errorMessage = '';
  usernameChecking = false;
  usernameAvailable = true;

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  // Check username availability when user types
  onUsernameChange() {
    if (this.signupData.username.length >= 3) {
      this.checkUsernameAvailability();
    }
  }

  checkUsernameAvailability() {
    if (this.usernameChecking) return;

    this.usernameChecking = true;
    this.userService.checkUsernameAvailability(this.signupData.username).subscribe({
      next: (result) => {
        this.usernameAvailable = result.available;
        this.usernameChecking = false;
      },
      error: () => {
        this.usernameChecking = false;
        this.usernameAvailable = true; // Assume available on error
      },
    });
  }

  getPasswordStrengthClass(): string {
    const strength = this.calculatePasswordStrength();
    if (strength < 2) return 'weak';
    if (strength < 4) return 'medium';
    return 'strong';
  }

  getPasswordStrengthText(): string {
    const strength = this.calculatePasswordStrength();
    if (this.signupData.password.length === 0) return '';
    if (strength < 2) return 'Weak password';
    if (strength < 4) return 'Medium password';
    return 'Strong password';
  }

  private calculatePasswordStrength(): number {
    const password = this.signupData.password;
    let strength = 0;

    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;

    return strength;
  }

  onSignup() {
    if (this.isLoading || !this.usernameAvailable) return;

    this.isLoading = true;
    this.errorMessage = '';

    const registerRequest: RegisterRequest = {
      username: this.signupData.username,
      displayName: this.signupData.displayName,
      email: this.signupData.email,
      password: this.signupData.password,
      bio: this.signupData.bio,
    };

    this.authService.register(registerRequest).subscribe({
      next: (response) => {
        console.log('Signup successful', response);
        // Navigate to user's dashboard after successful registration
        const username = response.user.username;
        this.router.navigate(['/dashboard', username]);
      },
      error: (error) => {
        console.error('Signup failed', error);
        if (error.status === 409) {
          this.errorMessage = 'Username or email is already taken. Please choose another.';
        } else if (error.status === 400) {
          this.errorMessage = 'Invalid data provided. Please check your information.';
        } else if (error.status === 0) {
          this.errorMessage = 'Unable to connect to server. Please check your connection.';
        } else {
          this.errorMessage = 'Account creation failed. Please try again later.';
        }
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      },
    });
  }

  navigateToLogin() {
    this.router.navigate(['/login']);
  }
}
