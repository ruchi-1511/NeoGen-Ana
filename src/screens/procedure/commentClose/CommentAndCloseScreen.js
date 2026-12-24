import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import {
  MessageSquarePlus,
  Send,
  X,
  MessageSquare,
  Clock,
  PenLine,
  Eraser,
  Save,
  Check,
} from 'lucide-react-native';
import { useTheme } from '../../../context/ThemeContext';
import { font } from '../../../utils/typography';
import { radius } from '../../../utils/theme';
import WizardShell from '../../../components/layout/WizardShell';
import PrimaryButton from '../../../components/ui/PrimaryButton';
import ToneButton from '../../../components/ui/ToneButton';
import SignaturePad from '../../../components/ui/SignaturePad';
import { EmptyState } from '../../../components/ui/SectionCard';
import { Row, NoteField, Field, Panel } from '../common/formKit';
import { goPrev, goNext } from '../../../navigation/flow';
import { useAuth } from '../../../context/AuthContext';
import { useCase } from '../../../context/CaseContext';
import { signerName } from '../../../utils/names';
import { commentStamp, shownStamp } from '../../../utils/apiFormat';
import { useToast } from '../../../context/ToastContext';
import useStageForm from '../common/useStageForm';
import { fromRecord, toPayload } from './apiMap';

export default function CommentAndCloseScreen({ navigation, route }) {
  const { colors } = useTheme();
  // The signed-in doctor signs and comments.
  const { doctorName: DOCTOR, user, users } = useAuth();
  const userName = user?.userName || '';
  const { savePatient, record, caseKey, readOnly, setStageUnsaved } = useCase();
  const toast = useToast();
  // Loads from and saves to the shared case record (`/patient/open`, `/patient/save`).
  const { data, set, save } = useStageForm({
    fromRecord,
    toPayload: d => toPayload(d, userName),
    initial: { comments: [] },
  });
  const comments = data.comments || [];
  const signed = data.signed || null;
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');
  const [strokes, setStrokes] = useState([]);
  const [problem, setProblem] = useState('');
  const [saved, setSaved] = useState(false);
  // A new case starts clean: a signature or typed comment must never follow the doctor to another patient.
  // Done while rendering (as `useStageForm` does), so the old values never show for a frame.
  const [shownKey, setShownKey] = useState(caseKey);
  if (shownKey !== caseKey) {
    setShownKey(caseKey);
    setStrokes([]);
    setDraft('');
    setAdding(false);
    setProblem('');
    setSaved(false);
  }
  // A drawn signature or a new comment that is not submitted is kept in no draft, so leaving asks
  // first. ':lost' tells the leave prompt that these entries would not come back.
  const unsent =
    !readOnly && ((adding && draft.trim() !== '') || (!signed && strokes.length > 0));
  useEffect(() => {
    setStageUnsaved('CommentAndClose:lost', unsent);
  }, [unsent, caseKey, setStageUnsaved]);
  // Who signed: the name saved with the record, the signed-in doctor until it is saved.
  const signer = signerName(record.Name, users) || DOCTOR;

  // Signing or adding a comment saves at once, as the old panel did (`next` = the data after the change).
  const persist = async next => {
    try {
      await savePatient(toPayload(next, userName));
      return true;
    } catch (e) {
      toast.error(e.message || 'Could not save. Please try again.');
      return false;
    }
  };

  // Submit Comment: needs the comment text and a signature; then the signature is shown as signed.
  const signAndSubmit = async () => {
    if (!(data.comment || '').trim()) {
      setProblem('Comment is required');
      return;
    }
    if (strokes.length === 0) {
      setProblem('Please sign before submitting');
      return;
    }
    setProblem('');
    const next = { ...data, signed: { strokes, dateTime: commentStamp() } };
    if (await persist(next)) {
      set('signed', next.signed);
      setSaved(false);
      toast.success('Comment saved.');
    }
  };

  const submit = async () => {
    if (!draft.trim()) return;
    const added = [
      ...comments,
      { userName: DOCTOR, newComment: draft.trim(), DateTime: commentStamp() },
    ];
    if (await persist({ ...data, comments: added })) {
      set('comments', added);
      setDraft('');
      setAdding(false);
    }
  };

  // The Save button: the comment is required (as in the old panel).
  const saveAll = async () => {
    if (!(data.comment || '').trim()) {
      setProblem('Comment is required');
      toast.error('Please enter the comment.');
      return;
    }
    setProblem('');
    if (await persist(data)) {
      setSaved(true);
      toast.success('Saved.');
    }
  };

  return (
    <WizardShell
      title="Comment & Close"
      onPrevFromFirst={() =>
        goPrev(navigation, 'CommentAndClose', route.params?.prev)
      }
      beforeNext={save}
      onFinish={() => goNext(navigation, 'CommentAndClose')}
      finishLabel="Preview & Finish"
    >
      <Panel
        title="Final comments"
        note={DOCTOR}
        icon={MessageSquare}
        tone="warning"
        large
      >
        <Row marginBottom={0}>
          <NoteField
            label="Comments"
            placeholder="Enter comments..."
            value={data.comment || ''}
            onChangeText={value => {
              set('comment', value);
              setSaved(false);
            }}
            editable={!signed}
            error={problem === 'Comment is required' ? problem : undefined}
            inputStyle={{ minHeight: 96 }}
          />
        </Row>
      </Panel>

      <Panel
        title="Signature"
        note={signed ? 'Signed' : readOnly ? undefined : 'Sign with your finger'}
        icon={PenLine}
        tone="secondary"
        large
      >
        {signed ? (
          <>
            <SignaturePad
              strokes={signed.strokes || []}
              imageUri={signed.image}
              readOnly
            />
            <Text
              style={{
                ...font(12.5, '600'),
                color: colors.textSecondary,
                marginTop: 8,
              }}
            >
              Signed by {signer} on {shownStamp(signed.dateTime)}
            </Text>
          </>
        ) : readOnly ? (
          <EmptyState message="Not signed" />
        ) : (
          <>
            <SignaturePad strokes={strokes} onChange={setStrokes} />
            {problem === 'Please sign before submitting' ? (
              <Text
                style={{
                  ...font(11, '500'),
                  color: colors.error,
                  marginTop: 4,
                }}
              >
                {problem}
              </Text>
            ) : null}
            <View className="flex-row" style={{ gap: 10, marginTop: 10 }}>
              <PrimaryButton
                title="Clear"
                variant="secondary"
                size="md"
                icon={Eraser}
                onPress={() => setStrokes([])}
                style={{ flex: 1 }}
              />
              <ToneButton
                title="Submit Comment"
                tone="secondary"
                icon={Send}
                onPress={signAndSubmit}
                style={{ flex: 1.4 }}
              />
            </View>
          </>
        )}
      </Panel>

      <Panel
        title="Comment history"
        note={comments.length ? `${comments.length}` : undefined}
        icon={Clock}
        tone="info"
        large
      >
        {comments.length === 0 ? (
          <EmptyState message="No comments yet" />
        ) : (
          comments.map((item, index) => (
            <View
              key={index}
              style={{
                marginBottom: 10,
                padding: 12,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: colors.surfaceAlt,
              }}
            >
              <View
                className="flex-row items-center justify-between"
                style={{ marginBottom: 4 }}
              >
                <Text style={{ ...font(13, '700'), color: colors.primaryDark }}>
                  {signerName(item.userName, users)}
                </Text>
                <Text
                  style={{ ...font(11.5, '600'), color: colors.textSecondary }}
                >
                  {shownStamp(item.DateTime)}
                </Text>
              </View>
              <Text style={{ ...font(13.5, '400'), color: colors.textPrimary }}>
                {item.newComment}
              </Text>
            </View>
          ))
        )}

        {readOnly ? null : adding ? (
          <View style={{ marginTop: 4 }}>
            <Field
              label="New Comment"
              placeholder="New comment"
              value={draft}
              onChangeText={setDraft}
            />
            <View className="flex-row" style={{ gap: 10, marginTop: 10 }}>
              <PrimaryButton
                title="Cancel"
                variant="secondary"
                size="md"
                icon={X}
                onPress={() => setAdding(false)}
                style={{ flex: 1 }}
              />
              <ToneButton
                title="Submit"
                tone="info"
                icon={Send}
                onPress={submit}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        ) : (
          <ToneButton
            title="Add Comment"
            tone="info"
            icon={MessageSquarePlus}
            onPress={() => setAdding(true)}
          />
        )}
      </Panel>

      {readOnly ? null : (
        <PrimaryButton
          title={saved ? 'Saved' : 'Save'}
          variant="soft"
          size="md"
          icon={saved ? Check : Save}
          onPress={saveAll}
        />
      )}
    </WizardShell>
  );
}
