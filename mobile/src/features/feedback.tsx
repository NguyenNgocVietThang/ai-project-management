import { useTranslation } from 'react-i18next';
import { Action, Label } from '../ui';

export function Feedback({ loading, failed, retry }: { loading?: boolean; failed?: boolean; retry?: () => void }) {
  const { t } = useTranslation();
  if (failed) return <>
    <Label>{t('requestFailed')}</Label>
    {retry && <Action title={t('retryFeature')} onPress={retry} />}
  </>;
  return loading ? <Label>{t('busyFeature')}</Label> : null;
}
