import * as Yup from "yup";

/**
 * Common validation schemas for forms across the application
 * These can be reused and composed together for different forms
 */

// Common field validators
export const emailSchema = Yup.string()
  .email("Invalid email")
  .required("Email is required");

export const passwordSchema = Yup.string()
  .min(6, "Password must be at least 6 characters")
  .required("Password is required");

export const strongPasswordSchema = Yup.string()
  .min(8, "Password must be at least 8 characters long")
  .matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
    "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
  )
  .required("Password is required");

export const optionalStrongPasswordSchema = Yup.string().test(
  "password-validation",
  "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
  function (value) {
    // If password is empty, it's valid (optional field)
    if (!value || value.length === 0) {
      return true;
    }
    // If password is provided, validate it
    return (
      value.length >= 8 &&
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/.test(
        value
      )
    );
  }
);

export const confirmPasswordSchema = (refField: string = "password") =>
  Yup.string()
    .oneOf([Yup.ref(refField)], "Passwords do not match")
    .required("Confirm Password is required");

export const nameSchema = Yup.string()
  .min(2, "Name must be at least 2 characters")
  .max(100, "Name must not exceed 100 characters")
  .required("Name is required");

export const firstNameSchema = Yup.string()
  .min(2, "First name must be at least 2 characters")
  .max(50, "First name must not exceed 50 characters")
  .required("First name is required");

export const lastNameSchema = Yup.string()
  .min(2, "Last name must be at least 2 characters")
  .max(50, "Last name must not exceed 50 characters")
  .required("Last name is required");

export const fullNameSchema = Yup.string()
  .min(2, "Full name must be at least 2 characters")
  .max(100, "Full name must not exceed 100 characters")
  .required("Full name is required");

export const aboutSchema = Yup.string()
  .max(500, "About must not exceed 500 characters")
  .nullable();

export const titleSchema = Yup.string()
  .min(3, "Title must be at least 3 characters")
  .max(200, "Title must not exceed 200 characters")
  .required("Title is required");

export const descriptionSchema = Yup.string()
  .min(10, "Description must be at least 10 characters")
  .required("Description is required");

export const statusSchema = Yup.string()
  .oneOf(["Active", "Blocked"], "Invalid status")
  .required("Status is required");

export const genderSchema = Yup.string()
  .oneOf(["Male", "Female", "Others"], "Invalid gender")
  .nullable();

export const languageSchema = Yup.string()
  .oneOf(
    ["English", "French", "Spanish", "German", "Italian"],
    "Invalid language"
  )
  .required("Language is required");

export const permissionsSchema = Yup.array()
  .of(Yup.string())
  .min(1, "At least one permission must be selected")
  .required("Permissions are required");

// Complete form validation schemas
export const loginValidationSchema = Yup.object().shape({
  email: emailSchema,
  password: passwordSchema,
  rememberMe: Yup.boolean().nullable(),
});

export const forgotPasswordValidationSchema = Yup.object().shape({
  email: emailSchema,
});

export const resetPasswordValidationSchema = Yup.object().shape({
  newpassword: passwordSchema,
  confirmpassword: Yup.string()
    .required("Confirm password is required")
    .oneOf([Yup.ref("newpassword")], "Passwords must match"),
});

export const changePasswordValidationSchema = Yup.object().shape({
  currentPassword: passwordSchema,
  newPassword: strongPasswordSchema,
  confirmPassword: confirmPasswordSchema("newPassword"),
});

export const profileBasicInfoValidationSchema = Yup.object().shape({
  name: fullNameSchema,
  email: emailSchema,
});

export const editUserValidationSchema = Yup.object().shape({
  firstName: firstNameSchema,
  lastName: lastNameSchema,
  email: emailSchema,
  status: statusSchema,
  gender: genderSchema,
  language: languageSchema,
  about: aboutSchema,
});

export const createSubAdminValidationSchema = Yup.object().shape({
  name: nameSchema,
  email: emailSchema,
  password: strongPasswordSchema,
  permissions: permissionsSchema,
});

export const updateSubAdminValidationSchema = Yup.object().shape({
  name: nameSchema,
  email: emailSchema,
  password: optionalStrongPasswordSchema,
  permissions: permissionsSchema,
});

export const pageValidationSchema = Yup.object().shape({
  title: titleSchema,
  description: descriptionSchema,
});

// Type exports for TypeScript
export type LoginFormValues = Yup.InferType<typeof loginValidationSchema>;
export type ForgotPasswordFormValues = Yup.InferType<
  typeof forgotPasswordValidationSchema
>;
export type ResetPasswordFormValues = Yup.InferType<
  typeof resetPasswordValidationSchema
>;
export type ChangePasswordFormValues = Yup.InferType<
  typeof changePasswordValidationSchema
>;
export type ProfileBasicInfoFormValues = Yup.InferType<
  typeof profileBasicInfoValidationSchema
>;
export type EditUserFormValues = Yup.InferType<typeof editUserValidationSchema>;
export type CreateSubAdminFormValues = Yup.InferType<
  typeof createSubAdminValidationSchema
>;
export type UpdateSubAdminFormValues = Yup.InferType<
  typeof updateSubAdminValidationSchema
>;
export type PageFormValues = Yup.InferType<typeof pageValidationSchema>;

