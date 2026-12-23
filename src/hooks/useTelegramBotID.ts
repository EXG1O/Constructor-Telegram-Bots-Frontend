import { useParams } from 'react-router-dom';

function useTelegramBotID(): number | null {
  const params = useParams();
  const id: number = Number(params.telegramBotID);
  return !Number.isNaN(id) ? id : null;
}

export default useTelegramBotID;
