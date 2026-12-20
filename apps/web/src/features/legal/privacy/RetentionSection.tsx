import { OperatorMail } from "./OperatorMail";

/** How long account data is kept and how to delete it. */
export function RetentionSection() {
  return (
    <>
      <h2>Keeping and deleting your data</h2>
      <p>
        We keep your account data for as long as your account exists. You can
        delete your account and all its data at any time from the account page
        on the website, or in the app from the menu (ACCOUNT, then DELETE
        ACCOUNT). You can also email <OperatorMail /> and we will delete it.
        Deleted data may stay in our database provider&apos;s short-term backups
        until they are overwritten.
      </p>
    </>
  );
}
