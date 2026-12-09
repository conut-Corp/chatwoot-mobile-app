import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { authActions } from './authActions';
import { User } from '@/types/User';
import type { WorkPreferences } from '@/types/common/AvailabilityStatus';
import { AuthHeaders, VerificationChannel } from './authTypes';
import { IS_WEB_PREVIEW } from '@/config/webPreview';
import {
  DEV_HOME_PREVIEW_TOKEN,
  DEV_HOME_PREVIEW_ENABLED,
} from '@/config/devHomePreview';
export interface AuthState {
  user: User | null;
  accessToken: string | null;
  uiFlags: {
    isLoggingIn: boolean;
    isResettingPassword: boolean;
    isVerifyingMfa: boolean;
  };
  headers: AuthHeaders | null;
  error: string | null;
  mfaToken: string | null;
  verificationChannel: VerificationChannel | null;
}
const previewUser: User = {
  id: 1,
  name: 'Web Preview User',
  account_id: 1,
  accounts: [{
    id: 1,
    name: 'Preview Workspace',
    role: 'administrator',
    status: 'active',
    availability: 'online',
    availability_status: 'online',
    active_at: new Date().toISOString(),
    auto_offline: false,
    permissions: [
      'administrator',
      'agent',
      'conversation_manage',
      'conversation_unassigned_manage',
      'conversation_participating_manage',
    ],
  }],
  email: 'preview@localhost',
  pubsub_token: '',
  avatar_url: '',
  available_name: 'Web Preview User',
  role: 'administrator',
  identifier_hash: '',
  availability: 'online',
  thumbnail: '',
  availability_status: 'online',
  type: 'user',
};

const emptyAuthState = (): AuthState => ({
  user: null,
  accessToken: null,
  uiFlags: {
    isLoggingIn: false,
    isResettingPassword: false,
    isVerifyingMfa: false,
  },
  headers: null,
  error: null,
  mfaToken: null,
  verificationChannel: null,
});

const initialState: AuthState = IS_WEB_PREVIEW
  ? {
      ...emptyAuthState(),
      user: previewUser,
      accessToken: 'web-preview-token',
      headers: { 'access-token': '', uid: previewUser.email, client: 'web-preview' },
    }
  : emptyAuthState();
export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: () => emptyAuthState(),
    enterDevHomePreview: state => {
      if (!DEV_HOME_PREVIEW_ENABLED) return;
      state.user = previewUser;
      state.accessToken = DEV_HOME_PREVIEW_TOKEN;
      state.headers = {
        'access-token': DEV_HOME_PREVIEW_TOKEN,
        uid: previewUser.email,
        client: 'dev-home-preview',
      };
      state.error = null;
      state.mfaToken = null;
      state.verificationChannel = null;
      state.uiFlags = {
        isLoggingIn: false,
        isResettingPassword: false,
        isVerifyingMfa: false,
      };
    },
    resetAuth: state => {
      Object.assign(state, emptyAuthState());
    },
    clearAuthError: state => {
      state.error = null;
    },
    clearMfaToken: state => {
      state.mfaToken = null;
      state.verificationChannel = null;
    },
    setCurrentUserAvailability(state, action) {
      const { users } = action.payload;
      const userId = state.user?.id;

      // Only proceed if we have a valid user and matching availability data
      if (!userId || !users[userId] || !state.user?.accounts) {
        return;
      }

      const newAvailability = users[userId];
      let needsUpdate = false;

      // Update the accounts array with the new availability
      const updatedAccounts = state.user.accounts.map(account => {
        if (account.id === state.user?.account_id) {
          // Since this event triggers frequently, we should verify if a state update is necessary to prevent unnecessary component re-renders.
          const shouldUpdateAccount =
            !account.availability || // availability doesn't exist
            account.availability !== newAvailability || // availability doesn't match
            account.availability_status !== newAvailability; // availability_status doesn't match
          if (shouldUpdateAccount) {
            needsUpdate = true;
            return {
              ...account,
              availability: newAvailability,
              availability_status: newAvailability,
            };
          }
        }
        return account;
      });
      if (needsUpdate) {
        state.user = {
          ...state.user,
          accounts: updatedAccounts,
        };
      }
    },
    setCurrentUserWorkPreferences(state, action: PayloadAction<WorkPreferences>) {
      const { accepts_conversations: acceptsConversations, accepts_calls: acceptsCalls } =
        action.payload;
      const account = state.user?.accounts?.find(({ id }) => id === state.user?.account_id);
      if (!account) return;
      if (account.accepts_conversations !== acceptsConversations) {
        account.accepts_conversations = acceptsConversations;
      }
      if (account.accepts_calls !== acceptsCalls) {
        account.accepts_calls = acceptsCalls;
      }
    },
    setAccount: (state, action) => {
      if (state.user) {
        state.user.account_id = action.payload;
      }
    },
  },
  extraReducers: builder => {
    builder
      .addCase(authActions.login.pending, state => {
        state.uiFlags.isLoggingIn = true;
        state.error = null;
      })
      .addCase(authActions.login.fulfilled, (state, action) => {
        // Enrolment is required before a session can be issued; the login screen
        // tells the user to set it up on the web app.
        if ('mfa_setup_required' in action.payload) {
          state.uiFlags.isLoggingIn = false;
          state.error = null;
          return;
        }
        // Check if MFA is required
        if ('mfa_required' in action.payload) {
          state.mfaToken = action.payload.mfa_token;
          state.verificationChannel = action.payload.verification_channel ?? null;
          state.uiFlags.isLoggingIn = false;
          state.error = null;
        } else {
          // Regular login success
          state.user = action.payload.user;
          state.headers = action.payload.headers;
          state.uiFlags.isLoggingIn = false;
          state.error = null;
          state.mfaToken = null;
          state.verificationChannel = null;
        }
      })
      .addCase(authActions.getProfile.fulfilled, (state, action) => {
        // Keep the locally selected account if a switch's profile refresh resolves with a
        // stale account_id, but only while it's still a member account; otherwise adopt the
        // refreshed active account (e.g. access to the previous account was removed).
        const activeAccountId = state.user?.account_id;
        const mergedUser = { ...state.user, ...action.payload } as User;
        const keepLocalAccount =
          activeAccountId != null &&
          (mergedUser.accounts ?? []).some(
            account => Number(account.id) === Number(activeAccountId),
          );
        state.user = {
          ...mergedUser,
          ...(keepLocalAccount ? { account_id: activeAccountId } : {}),
        };
      })
      .addCase(authActions.login.rejected, (state, action) => {
        state.uiFlags.isLoggingIn = false;
        state.error = action.payload?.errors[0] ?? null;
      })
      .addCase(authActions.resetPassword.pending, state => {
        state.uiFlags.isResettingPassword = true;
        state.error = null;
      })
      .addCase(authActions.resetPassword.fulfilled, (state, action) => {
        state.uiFlags.isResettingPassword = false;
        state.error = null;
      })
      .addCase(authActions.resetPassword.rejected, (state, action) => {
        state.uiFlags.isResettingPassword = false;
      })
      .addCase(authActions.updateAvailability.fulfilled, (state, action) => {
        state.user = {
          ...state.user,
          ...action.payload.user,
        };
        // Server applies status asynchronously.
        const availability = action.meta.arg?.profile?.availability;
        const accountId = state.user?.account_id;
        if (availability && state.user?.accounts) {
          state.user.accounts = state.user.accounts.map(account =>
            account.id === accountId
              ? { ...account, availability, availability_status: availability }
              : account,
          );
        }
      })
      .addCase(authActions.updateWorkPreferences.fulfilled, (state, action) => {
        state.user = {
          ...state.user,
          ...action.payload.user,
        };
      })
      .addCase(authActions.verifyMfa.pending, state => {
        state.uiFlags.isVerifyingMfa = true;
        state.error = null;
      })
      .addCase(authActions.verifyMfa.fulfilled, (state, action) => {
        if ('mfa_setup_required' in action.payload) {
          state.uiFlags.isVerifyingMfa = false;
          state.error = null;
          state.mfaToken = null;
          state.verificationChannel = null;
          return;
        }
        state.user = action.payload.user;
        state.headers = action.payload.headers;
        state.uiFlags.isVerifyingMfa = false;
        state.error = null;
        state.mfaToken = null;
        state.verificationChannel = null;
      })
      .addCase(authActions.verifyMfa.rejected, (state, action) => {
        state.uiFlags.isVerifyingMfa = false;
        state.error = action.payload?.errors[0] ?? null;
      })
      .addCase(authActions.loginWithSso.pending, state => {
        state.uiFlags.isLoggingIn = true;
        state.error = null;
      })
      .addCase(authActions.loginWithSso.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.headers = action.payload.headers;
        state.uiFlags.isLoggingIn = false;
        state.error = null;
        state.mfaToken = null;
        state.verificationChannel = null;
      })
      .addCase(authActions.loginWithSso.rejected, (state, action) => {
        state.uiFlags.isLoggingIn = false;
        state.error = action.payload?.errors[0] ?? null;
      });
  },
});
export const {
  logout,
  enterDevHomePreview,
  setAccount,
  resetAuth,
  setCurrentUserAvailability,
  setCurrentUserWorkPreferences,
  clearAuthError,
  clearMfaToken,
} = authSlice.actions;
export default authSlice.reducer;
