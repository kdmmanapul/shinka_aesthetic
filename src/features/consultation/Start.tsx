import Form from 'next/form';
import { groups, proceduresIn } from '@/content/procedures';

/** The first question of the booking form. It opens the form with the answer filled in. */
export function Start({ procedure = '' }: { procedure?: string }) {
  return (
    <Form action="/consultation" className="field max-w-[30rem]">
      <label htmlFor="start">What would you like to improve?</label>
      <div className="flex gap-3 max-sm:flex-col">
        <select id="start" name="procedure" defaultValue={procedure} className="sm:flex-1">
          <option value="">I’m not sure yet</option>
          {groups.map((group) => (
            <optgroup key={group.id} label={group.title}>
              {proceduresIn(group.id).map(({ slug, name }) => (
                <option key={slug} value={slug}>
                  {name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <button type="submit" className="button button-light">
          Start booking
        </button>
      </div>
    </Form>
  );
}
