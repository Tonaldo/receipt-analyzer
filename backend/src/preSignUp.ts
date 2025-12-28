import { PreSignUpTriggerHandler } from 'aws-lambda';

/**
 * Pre Sign-up Lambda trigger handler
 * Automatically confirms and verifies users during registration
 * 
 * AWS Documentation: https://docs.aws.amazon.com/cognito/latest/developerguide/user-pool-lambda-pre-sign-up.html
 */
export const handler: PreSignUpTriggerHandler = async (event) => {
    // Auto-confirm the user
    event.response.autoConfirmUser = true;

    // Auto-verify email if email is present
    if (event.request.userAttributes.email) {
        event.response.autoVerifyEmail = true;
    }

    // Auto-verify phone number if phone is present
    if (event.request.userAttributes.phone_number) {
        event.response.autoVerifyPhone = true;
    }

    return event;
};

