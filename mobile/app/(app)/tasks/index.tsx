import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Action, Label, Screen } from '../../../src/ui';
import { Feedback } from '../../../src/features/feedback';
import { useAssignments, useTask } from '../../../src/features/hooks';

function AssignedTask({ id }: { id: number }) {
  const { t } = useTranslation();
  const router = useRouter();
  const task = useTask(id);
  return <Action title={task.data?.name ?? t('taskNumber', { id })}
    onPress={() => router.push({ pathname: '/tasks/[id]', params: { id } })} />;
}

export default function Tasks() {
  const { t } = useTranslation();
  const list = useAssignments();
  const assignments = list.data?.pages.flat() ?? [];
  return <Screen>
    <Label>{t('jobsTitle')}</Label>
    <Feedback loading={list.isPending} failed={list.isError} retry={() => void list.refetch()} />
    {list.isSuccess && !assignments.length && <Label>{t('emptyJobs')}</Label>}
    {Array.from(new Set(assignments.map(a => a.task_id))).map(id => <AssignedTask key={id} id={id} />)}
    {list.hasNextPage && <Action title={t('loadMore')} disabled={list.isFetching} onPress={() => void list.fetchNextPage()} />}
  </Screen>;
}
