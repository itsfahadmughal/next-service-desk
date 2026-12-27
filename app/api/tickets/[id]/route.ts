import { updateTicket } from "../../../../lib/store";
import { ValidationError } from "../../../../lib/tickets";
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }
  try {
    const { id } = await params;
    const ticket = updateTicket(id, body);
    if (!ticket)
      return Response.json({ error: "Ticket not found." }, { status: 404 });
    return Response.json({ ticket });
  } catch (e) {
    if (e instanceof ValidationError)
      return Response.json({ error: e.message }, { status: 422 });
    throw e;
  }
}
