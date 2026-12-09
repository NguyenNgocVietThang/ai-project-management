import { useState, useEffect } from 'react';
import { isAxiosError } from 'axios';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Action, Field, Label, Screen } from '../../src/ui';
import { Feedback } from '../../src/features/feedback';
import { useActiveTimer, useRefreshWorklogs, useTask, useWorkAction, useWorklogHistory } from '../../src/features/hooks';

function elapsed(start: string, now: number) {
  // Một số DB trả giờ UTC không có hậu tố múi giờ.
  const timestamp = /(?:Z|[+-]\d{2}:\d{2})$/i.test(start) ? start : start + 'Z';
  const seconds = Math.max(0, Math.floor((now - Date.parse(timestamp)) / 1000));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(unit => String(unit).padStart(2, '0')).join(':');
}

function Clock({ start }: { start: string }) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const clock = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(clock);
  }, []);
  return <Label>{elapsed(start, now)}</Label>;
}

function today() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
}

export default function Worklogs() {
  const { t } = useTranslation();
  const router = useRouter();
  const id = Number(useLocalSearchParams<{ taskId?: string }>().taskId);
  const selected = Number.isSafeInteger(id) && id > 0;
  const task = useTask(id);
  const timer = useActiveTimer();
  const refreshWorklogs = useRefreshWorklogs();
  const change = useWorkAction();
  const canRead = !!task.data?.capabilities?.can_read_worklogs;
  const history = useWorklogHistory(id, canRead);
  const entries = history.data?.pages.flat() ?? [];
  const uncertain = change.isError && change.variables.action === 'manual' && isAxiosError(change.error)
    && (!change.error.response || change.error.response.status >= 500);
  const [date, setDate] = useState(today);
  const [hours, setHours] = useState('');
  const [note, setNote] = useState('');
  const [invalid, setInvalid] = useState(false);
  const active = timer.data;
  function save() {
    const value = Number(hours.trim().replace(',', '.'));
    const parsed = new Date(date + 'T00:00:00Z');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date
      || !Number.isFinite(value) || value <= 0 || value > 24) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    change.mutate({ action: 'manual', taskId: id, body: { hours: value, log_date: date, description: note.trim() || null } }, {
      onSuccess: () => { setHours(''); setNote(''); },
    });
  }
  return <Screen>
    <Label>{t('logsTitle')}</Label>
    <Action title={t('refreshWorklogs')} disabled={timer.isFetching || task.isFetching || history.isFetching || change.isPending}
      onPress={() => void refreshWorklogs(id, canRead)} />
    <Feedback loading={timer.isPending} failed={timer.isError} retry={() => void timer.refetch()} />
    {active ? <>
      <Label>{t('activeLog', { id: active.task_id })}</Label>
      {!!active.start_time && <Clock start={active.start_time} />}
      <Action title={t('stopLog')} disabled={change.isPending}
        onPress={() => change.mutate({ action: 'stop', logId: active.id, taskId: active.task_id })} />
    </> : timer.isSuccess && <Label>{t('noTimer')}</Label>}
    <Action title={t('selectJob')} onPress={() => router.push('/tasks')} />
    {selected && <Feedback loading={task.isPending} failed={task.isError} retry={() => void task.refetch()} />}
    {task.data?.capabilities?.can_log_work && <>
      <Label>{task.data.name}</Label>
      <Action title={t('startLog')} disabled={!!active || !timer.isSuccess || change.isPending}
        onPress={() => change.mutate({ action: 'start', taskId: id })} />
      <Label>{t('manualLog')}</Label>
      <Label>{t('logDate')}</Label><Field accessibilityLabel={t('logDate')} value={date} onChangeText={setDate} />
      <Label>{t('logHours')}</Label><Field accessibilityLabel={t('logHours')} keyboardType="decimal-pad" value={hours} onChangeText={setHours} />
      <Label>{t('logNote')}</Label><Field accessibilityLabel={t('logNote')} value={note} onChangeText={setNote} multiline />
      {invalid && <Label>{t('invalidLog')}</Label>}
      <Action title={t('saveLog')} disabled={change.isPending} onPress={save} />
      {change.isSuccess && change.variables.action === 'manual' && <Label>{t('savedLog')}</Label>}
    </>}
    {uncertain ? <Label>{t('uncertainLog')}</Label> : <Feedback failed={change.isError} />}
    {canRead && <>
      <Label>{t('logHistory')}</Label>
      <Feedback loading={history.isPending} failed={history.isError} retry={() => void history.refetch()} />
      {history.isSuccess && !entries.length && <Label>{t('emptyHistory')}</Label>}
      {entries.map(entry => <View key={entry.id}>
        <Label>{t('historyEntry', { date: entry.log_date, hours: entry.hours })}</Label>
        {!!entry.user?.full_name && <Label>{entry.user.full_name}</Label>}
        {!!entry.description && <Label>{entry.description}</Label>}
      </View>)}
      {history.hasNextPage && <Action title={t('loadMore')} disabled={history.isFetching} onPress={() => void history.fetchNextPage()} />}
    </>}
  </Screen>;
}
