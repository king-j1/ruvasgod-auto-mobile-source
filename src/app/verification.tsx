
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';

const API_URL = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const DOCUMENTS = [
  { type: 'identity_document', label: 'Identity document' },
  { type: 'drivers_license', label: "Driver's licence" },
] as const;

type DocumentType = (typeof DOCUMENTS)[number]['type'];

type Verification = {
  _id: string;
  status: 'pending' | 'approved' | 'rejected' | 'more_information_required';
  reviewNotes?: string;
  reviewedAt?: string | null;
  documents: {
    documentType: DocumentType;
    originalName: string;
    mimeType: string;
    size: number;
  }[];
};

type ApiResponse = {
  success?: boolean;
  message?: string;
  verification?: Verification | null;
  status?: string;
};

const statusLabels: Record<string, string> = {
  pending: 'Pending review',
  approved: 'Approved',
  rejected: 'Rejected',
  more_information_required: 'More information required',
};

export default function VerificationScreen() {
  const router = useRouter();
  const { token, user, loading: authLoading } = useAuth();

  const [verification, setVerification] = useState<Verification | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [uploading, setUploading] = useState<DocumentType | null>(null);
  const [error, setError] = useState('');
  const customerOnlyError =
    user?.role && user.role !== 'customer'
      ? 'Document submission is available to customer accounts only.'
      : '';

  const requestJson = useCallback(
    async (path: string, options: RequestInit = {}) => {
      if (!API_URL) throw new Error('The API URL is not configured.');
      if (!token) throw new Error('Please log in to continue.');

      const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
          ...options.headers,
        },
      });

      const data = (await response.json().catch(() => ({}))) as ApiResponse;

      if (!response.ok || data.success === false) {
        throw new Error(data.message || `Request failed (${response.status}).`);
      }

      return data;
    },
    [token],
  );

  const loadVerification = useCallback(async () => {
    if (!token) return;

    setLoadingStatus(true);
    setError('');

    try {
      const data = await requestJson('/api/customer-verifications/me');
      setVerification(data.verification ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load verification status.');
    } finally {
      setLoadingStatus(false);
    }
  }, [requestJson, token]);

  useEffect(() => {
    if (authLoading) return;

    if (!token) {
      router.replace('/login');
      return;
    }

    if (customerOnlyError) return;

    void Promise.resolve().then(loadVerification);
  }, [authLoading, token, customerOnlyError, router, loadVerification]);

  async function chooseAndUpload(documentType: DocumentType) {
    if (!token || uploading) return;

    try {
      setError('');

      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled || !result.assets.length) return;

      const asset = result.assets[0];

      if (asset.size == null || asset.size <= 0) {
        throw new Error('The file size could not be checked. Please choose another file.');
      }

      if (asset.size > MAX_FILE_SIZE) {
        throw new Error('The document must be 5 MB or smaller.');
      }

      const allowedTypes = [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
        'application/pdf',
      ];

      if (!asset.mimeType || !allowedTypes.includes(asset.mimeType.toLowerCase())) {
        throw new Error('Choose a JPG, PNG, WEBP, or PDF document.');
      }

      setUploading(documentType);

      const form = new FormData();
      form.append('documentType', documentType);

      if (asset.file) {
        form.append('document', asset.file, asset.name);
      } else {
        form.append(
          'document',
          {
            uri: asset.uri,
            name: asset.name,
            type: asset.mimeType,
          } as unknown as Blob,
        );
      }

      const data = await requestJson('/api/customer-verifications/me/documents', {
        method: 'POST',
        body: form,
      });

      await loadVerification();

      Alert.alert(
        'Document uploaded',
        `Your ${documentType === 'identity_document' ? 'identity document' : "driver's licence"} was submitted successfully. Your verification status is ${data.status ?? 'pending'}.`,
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Document upload failed.';
      setError(message);
      Alert.alert('Upload unsuccessful', message);
    } finally {
      setUploading(null);
    }
  }

  if (
    authLoading ||
    (loadingStatus && !verification && !error && !customerOnlyError)
  ) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#C9A227" />
        <Text style={styles.muted}>Loading your verification...</Text>
      </View>
    );
  }

  const documents = verification?.documents ?? [];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Pressable onPress={() => router.back()} style={styles.backButton}>
        <Text style={styles.backText}>‹ Back</Text>
      </Pressable>

      <Text style={styles.heading}>Customer Verification</Text>
      <Text style={styles.description}>
        Submit both documents so our team can review your customer verification.
        Accepted files: JPG, PNG, WEBP or PDF, up to 5 MB each.
      </Text>

      {customerOnlyError || error ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{customerOnlyError || error}</Text>
          <Pressable onPress={() => void loadVerification()}>
            <Text style={styles.retry}>Try again</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.statusCard}>
        <Text style={styles.sectionTitle}>Verification status</Text>
        <Text style={styles.status}>
          {verification
            ? statusLabels[verification.status] ?? verification.status
            : 'Not submitted yet'}
        </Text>

        {verification?.reviewNotes ? (
          <>
            <Text style={styles.notesTitle}>Reviewer&#39;s notes</Text>
            <Text style={styles.notes}>{verification.reviewNotes}</Text>
          </>
        ) : null}

        {verification?.reviewedAt ? (
          <Text style={styles.muted}>
            Reviewed: {new Date(verification.reviewedAt).toLocaleDateString()}
          </Text>
        ) : null}
      </View>

      {DOCUMENTS.map((item) => {
        const uploaded = documents.some((doc) => doc.documentType === item.type);
        const busy = uploading === item.type;

        return (
          <View key={item.type} style={styles.documentCard}>
            <Text style={styles.sectionTitle}>{item.label}</Text>
            <Text style={styles.muted}>
              {uploaded
                ? documents.find((doc) => doc.documentType === item.type)?.originalName
                : 'No document submitted yet'}
            </Text>

            <Pressable
              accessibilityRole="button"
              disabled={Boolean(uploading) || uploaded}
              onPress={() => void chooseAndUpload(item.type)}
              style={[
                styles.button,
                (Boolean(uploading) || uploaded) && styles.disabledButton,
              ]}
            >
              {busy ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>
                  {uploaded ? 'Document submitted' : `Choose and upload`}
                </Text>
              )}
            </Pressable>

            {uploaded ? (
              <Text style={styles.successText}>✓ Received by the server</Text>
            ) : null}
          </View>
        );
      })}

      {loadingStatus ? (
        <ActivityIndicator color="#C9A227" />
      ) : (
        <Pressable onPress={() => void loadVerification()} style={styles.refreshButton}>
          <Text style={styles.refreshText}>Refresh verification status</Text>
        </Pressable>
      )}

      <Text style={styles.footer}>
        Both documents must be submitted before an administrator can approve your verification.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 22,
    paddingTop: 35,
    backgroundColor: '#FBF8F1',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
    backgroundColor: '#FBF8F1',
  },
  backButton: { marginBottom: 20, alignSelf: 'flex-start' },
  backText: { color: '#8A672B', fontSize: 16, fontWeight: '700' },
  heading: { fontSize: 27, fontWeight: '800', color: '#0F1B2D', marginBottom: 10, letterSpacing: -0.5 },
  description: { color: '#5E6672', fontSize: 15, lineHeight: 23, marginBottom: 20 },
  statusCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E7E0D0',
    marginBottom: 16,
    gap: 9,
    shadowColor: '#0F1B2D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 2,
  },
  documentCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E7E0D0',
    marginBottom: 14,
    gap: 12,
    shadowColor: '#0F1B2D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 2,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: '#0F1B2D' },
  status: { fontSize: 16, fontWeight: '700', color: '#8A672B' },
  muted: { fontSize: 14, lineHeight: 20, color: '#69717D' },
  notesTitle: { fontSize: 14, fontWeight: '700', color: '#242A33' },
  notes: { color: '#414955', lineHeight: 21 },
  button: {
    minHeight: 50,
    borderRadius: 12,
    backgroundColor: '#0F1B2D',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },
  disabledButton: { backgroundColor: '#8D9299' },
  buttonText: { color: '#E4C98F', fontWeight: '800', textAlign: 'center' },
  successText: { color: '#237744', fontWeight: '600', fontSize: 13 },
  errorBox: {
    backgroundColor: '#FDECEC',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    gap: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#B42318',
  },
  errorText: { color: '#9B2525', lineHeight: 21 },
  retry: { color: '#8A672B', fontWeight: '800' },
  refreshButton: { alignSelf: 'center', padding: 14, marginTop: 4 },
  refreshText: { color: '#8A672B', fontWeight: '800' },
  footer: { marginTop: 12, marginBottom: 25, color: '#69717D', lineHeight: 21 },
});
