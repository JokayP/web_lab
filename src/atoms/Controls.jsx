export function PrimaryButton({ children }) {
  return <button type="submit" className="primary">{children}</button>;
}

export function Input(props) {
  return <input {...props} />;
}

export function Label({ children }) {
  return <label>{children}</label>;
}
