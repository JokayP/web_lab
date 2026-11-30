import { Input, Label } from '../atoms/Controls';

export default function Field({ label, ...inputProps }) {
  return <Label>{label}<Input required {...inputProps} /></Label>;
}
