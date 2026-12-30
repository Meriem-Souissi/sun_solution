"use client";

type BlueButtonProps = {
  children: React.ReactNode;
  icon?: React.ReactElement;
  className?: string;
  type?: "submit" | "reset" | "button";
  onClick?: React.MouseEventHandler;
  disabled?: boolean; // grisé, par exemple pendant un envoi
};

const BlueButton = (props: BlueButtonProps) => {
  return (
    <button
      className={`blue-button disabled:cursor-wait disabled:opacity-70 ${props.className}`}
      onClick={props.onClick}
      type={props.type}
      disabled={props.disabled}
    >
      <span>{props.children}</span>
      {props.icon}
    </button>
  );
};

export default BlueButton;
