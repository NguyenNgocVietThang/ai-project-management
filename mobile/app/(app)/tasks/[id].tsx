import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Action, Label, Screen } from '../../../src/ui';
import { Feedback } from '../../../src/features/feedback';
import { availableTransitions, useChangeStatus, useTask } from '../../../src/features/hooks';

export default function TaskDetail() {
  const { t } = useTranslation();
  const router = useRouter();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const query = useTask(id);
  const change = useChangeStatus(id);
  const task = query.data;
  if (!Number.isSafeInteger(id) || id < 1) return <Screen><Label>{t('invalidTask')}</Label></Screen>;
  return <Screen>
    <Feedback loading={query.isPending} failed={query.isError} retry={() => void query.refetch()} />
    {task && <>
      <Label>{task.name}</Label>
      {!!task.description && <Label>{task.description}</Label>}
      <Label>{t('statusFeature', { status: t(task.status) })}</Label>
      {!!task.due_date && <Label>{t('dueFeature', { date: task.due_date })}</Label>}
      {task.capabilities?.can_change_status && <>
        <Label>{t('changeFeature')}</Label>
        {availableTransitions(task.status).map(status => <Action key={status} title={t(status)} disabled={change.isPending}
          onPress={() => change.mutate(status)} />)}
      </>}
      <Feedback failed={change.isError} />
      {task.capabilities?.can_log_work && <Action title={t('openLog')}
        onPress={() => router.push({ pathname: '/worklogs', params: { taskId: id } })} />}
    </>}
  </Screen>;
}
