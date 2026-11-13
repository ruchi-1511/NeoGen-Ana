import React, { useState } from 'react';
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
import { useTheme } from '../context/ThemeContext';
import { font } from '../utils/typography';
import { radius } from '../utils/theme';
import WizardShell from '../components/WizardShell';
import PrimaryButton from '../components/PrimaryButton';
import ToneButton from '../components/ToneButton';
import SignaturePad from '../components/SignaturePad';
import { EmptyState } from '../components/SectionCard';
import { Row, NoteField, Field, Panel } from './preop/shared';
import { goPrev, goNext } from '../navigation/flow';

const DOCTOR = 'Dr. Suriya';

const stamp = () => {
  const now = new Date();
  const time = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${now.toISOString().split('T')[0]} - ${time}`;
};

export default function CommentAndCloseScreen({ navigation, route }) {
  const { colors } = useTheme();
  const [data, setData] = useState({});
  const [comments, setComments] = useState([]);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');
  const [strokes, setStrokes] = useState([]);
  const [signed, setSigned] = useState(null);
  const [problem, setProblem] = useState('');
  const [saved, setSaved] = useState(false);

  // Submit Comment: needs the comment text and a signature; then the signature is shown as signed.
  const signAndSubmit = () => {
    if (!(data.comment || '').trim()) {
      setProblem('Comment is required');
      return;
    }
    if (strokes.length === 0) {
      setProblem('Please sign before submitting');
      return;
    }
    setProblem('');
    setSigned({ strokes, dateTime: stamp() });
    setSaved(false);
  };

  const submit = () => {
    if (!draft.trim()) return;
    setComments(prev => [
      ...prev,
      { userName: DOCTOR, newComment: draft.trim(), DateTime: stamp() },
    ]);
    setDraft('');
    setAdding(false);
  };

  return (
    <WizardShell
      title="Comment & Close"
      onPrevFromFirst={() =>
        goPrev(navigation, 'CommentAndClose', route.params?.prev)
      }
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
            onChangeText={value =>
              setData(prev => ({ ...prev, comment: value }))
            }
            editable={!signed}
            error={problem === 'Comment is required' ? problem : undefined}
            inputStyle={{ minHeight: 96 }}
          />
        </Row>
      </Panel>

      <Panel
        title="Signature"
        note={signed ? 'Signed' : 'Sign with your finger'}
        icon={PenLine}
        tone="secondary"
        large
      >
        {signed ? (
          <>
            <SignaturePad strokes={signed.strokes} readOnly />
            <Text
              style={{
                ...font(12.5, '600'),
                color: colors.textSecondary,
                marginTop: 8,
              }}
            >
              Signed by {DOCTOR} on {signed.dateTime}
            </Text>
          </>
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
                  {item.userName}
                </Text>
                <Text
                  style={{ ...font(11.5, '600'), color: colors.textSecondary }}
                >
                  {item.DateTime}
                </Text>
              </View>
              <Text style={{ ...font(13.5, '400'), color: colors.textPrimary }}>
                {item.newComment}
              </Text>
            </View>
          ))
        )}

        {adding ? (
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

      <PrimaryButton
        title={saved ? 'Saved' : 'Save'}
        variant="soft"
        size="md"
        icon={saved ? Check : Save}
        onPress={() => setSaved(true)}
      />
    </WizardShell>
  );
}
