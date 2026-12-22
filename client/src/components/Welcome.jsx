export default function Welcome({ onAdd, onLoadSample }) {
  return (
    <section className="card welcome">
      <h1>Start with one application</h1>
      <p>Add a role you’ve applied for. After 7 quiet days, you’ll be told to follow up.</p>
      <div>
        <button className="btn" onClick={onAdd}>
          Add application
        </button>
        <button className="btn btn-outline" onClick={onLoadSample}>
          Explore with sample data
        </button>
      </div>
    </section>
  );
}
