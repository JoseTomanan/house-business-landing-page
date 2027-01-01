import { FaFacebookMessenger } from "react-icons/fa6";
import { MESSENGER_URL } from "@/constants";

export function MessengerButton() {
  return (
    <a
      href={MESSENGER_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="tap-control secondary-action shrink-0"
    >
      <FaFacebookMessenger className="size-5" aria-hidden="true" />
      Chat on Messenger
    </a>
  );
}
