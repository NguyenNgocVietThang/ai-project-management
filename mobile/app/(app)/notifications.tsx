import { useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Action, Label, Screen } from '../../src/ui';
import { Feedback } from '../../src/features/feedback';
import { useNotifications, useNotificationAction, useUnreadCount } from '../../src/features/hooks';

export default function Notifications() {
  const { t } = useTranslation();
  const [unread, setUnread] = useState(false);
  const list = useNotifications(unread);
  const change = useNotificationAction();
  const items = list.data?.pages.flatMap(page => page.items) ?? [];
  const unreadQuery = useUnreadCount();
  const count = unreadQuery.data ?? list.data?.pages[0]?.unread_count;
  return <Screen>
    <Label>{t('inboxTitle')}</Label>
    {count != null && <Label>{t('unreadCount', { count })}</Label>}
    <Feedback failed={unreadQuery.isError} retry={() => void unreadQuery.refetch()} />
    <Action title={t('allNotices')} disabled={!unread} onPress={() => setUnread(false)} />
    <Action title={t('unreadNotices')} disabled={unread} onPress={() => setUnread(true)} />
    <Action title={t('readAll')} disabled={!count || change.isPending} onPress={() => change.mutate({ action: 'all' })} />
    <Feedback loading={list.isPending} failed={list.isError} retry={() => void list.refetch()} />
    <Feedback failed={change.isError} />
    {list.isSuccess && !items.length && <Label>{t('emptyNotices')}</Label>}
    {items.map(item => <View key={item.id} style={{ gap: 6 }}>
      <Label>{item.title}</Label><Label>{item.message}</Label>
      {!item.is_read && <Action title={t('readOne')} disabled={change.isPending} onPress={() => change.mutate({ action: 'read', id: item.id })} />}
      <Action title={t('deleteNotice')} disabled={change.isPending} onPress={() => change.mutate({ action: 'delete', id: item.id })} />
    </View>)}
    {list.hasNextPage && <Action title={t('loadMore')} disabled={list.isFetching} onPress={() => void list.fetchNextPage()} />}
  </Screen>;
}
