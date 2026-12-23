import useTelegramBotID from './useTelegramBotID';

function useRequireTelegramBotID() {
  const id = useTelegramBotID();

  if (id === null) {
    throw new Error(
      'useRequireTelegramBotID must be used within TelegramBotMenu routes.',
    );
  }

  return id;
}

export default useRequireTelegramBotID;
