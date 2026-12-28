"use strict";
/* All lessons, questions and exercises. Text in `backticks` is shown as code.
   M = multiple choice, Say = answer out loud, L = lesson, X = coding exercise.
   {run:"cs"|"js"} marks code whose printed output is the answer. */
const TRACKS=[
 {id:"cs",n:"C# and .NET",s:"async, LINQ, memory, types"},
 {id:"web",n:"ASP.NET Core",s:"DI, middleware, APIs, security"},
 {id:"sql",n:"SQL Server and EF Core",s:"joins, indexes, transactions, N+1"},
 {id:"js",n:"JavaScript",s:"closures, promises, the DOM"},
 {id:"des",n:"Design and testing",s:"trade-offs, scale, tests, AI tools"},
 {id:"beh",n:"Behavioral",s:"your stories, told well"}];
const TOPICS={
 async:["cs","async and await"],types:["cs","Value and reference types"],linq:["cs","LINQ and iterators"],oop:["cs","Interfaces and OOP"],mem:["cs","Memory and disposal"],
 di:["web","Dependency injection"],pipe:["web","Middleware pipeline"],api:["web","Building APIs"],sec:["web","Security"],perf:["web","Caching and performance"],
 join:["sql","Joins and NULLs"],index:["sql","Indexes and slow queries"],tran:["sql","Transactions and locking"],win:["sql","Grouping and window functions"],ef:["sql","EF Core"],
 jsb:["js","Scope, this and equality"],jsa:["js","Promises and the event loop"],dom:["js","The browser"],
 test:["des","Testing"],arch:["des","Design and trade-offs"],ai:["des","Working with AI tools"],
 star:["beh","Telling your stories"]};
const Q=[],L=[],X=[];
const M=(id,t,d,q,code,a,w,why,o)=>Q.push({id,t,d,q,code,a,w,why,...o});
const Say=(id,t,d,q,pts,model,next)=>Q.push({id,t,d,q,pts,model,next,say:true});
const Le=(t,parts,next)=>L.push({t,parts,next});
const C=s=>({code:s});

/* ================= LESSONS ================= */
Le("async",["`await` doesn't create a thread. It registers the rest of the method as a continuation and gives the thread back while the I/O is in progress. In a web app that means one thread can serve other requests while yours waits for SQL Server.",
C(`// Blocks a thread for the whole call
var user = GetUserAsync(id).Result;

// Frees the thread while waiting
var user = await GetUserAsync(id);`),
"Blocking with `.Result` or `.Wait()` can deadlock in classic ASP.NET, WinForms and WPF, because the continuation needs a context that the blocked thread is holding. ASP.NET Core has no such context, so you don't get that deadlock. You can still run out of thread pool threads under load.",
"Avoid `async void` except for event handlers: the caller can't await it, and its exceptions can crash the process. Use `Task.WhenAll` for independent calls, and pass a `CancellationToken` down so abandoned requests stop working."],
"Does async make a single request faster? No. It improves how many requests you can serve at once.");
Le("types",["A `struct` is a value type: assigning it copies the data. A `class` is a reference type: assigning it copies the reference, so both variables point to one object.",
C(`var a = new Point(1, 2);  // struct
var b = a;                // full copy
b.X = 9;                  // a.X is still 1`),
"\"Structs live on the stack\" is a common half-truth. A struct that is a field of a class, or in an array, lives on the heap with its owner. The reliable difference is copy behavior.",
"Boxing wraps a value type in an object on the heap, for example when you assign an `int` to `object`. `string` is a reference type, but it's immutable and `==` compares its contents. A `record` is a class with generated value equality and `with` support."],
"When would you choose a struct? When it's small, immutable and represents a single value, such as money or a coordinate.");
Le("linq",["Most LINQ operators are lazy. Building a query runs nothing; enumerating it does, every time you enumerate.",
C(`var big = orders.Where(o => o.Total > 100); // nothing yet
var n = big.Count();     // runs once
var list = big.ToList(); // runs again`),
"`IEnumerable<T>` works in memory with delegates. `IQueryable<T>` holds an expression tree that a provider such as EF Core turns into SQL. Call `AsEnumerable()` or `ToList()` too early and the filter runs in your app after loading every row.",
"`First` throws when nothing matches and `FirstOrDefault` returns the default. `Single` also throws if there's more than one, so use it when duplicates would be a bug."],
"How would you spot a filter running in memory? Log the SQL EF generates and look for a missing WHERE.");
Le("oop",["An interface describes what something can do. An abstract class shares code and state between closely related types. A class can implement many interfaces but inherit from only one class.",
C(`public interface IPaymentGateway
{
    Task<Receipt> ChargeAsync(Money amount, CancellationToken ct);
}`),
"`virtual` with `override` picks the method by the object's real type. `new` hides the method, so the variable's declared type decides which one runs. That's a favorite trick question.",
"For SOLID, don't recite the letters. Describe a time you split a class that did too much, or put an interface in front of something so that you could test it."],
"Should every class have an interface? No. Add one when you need a second implementation, a test seam or a boundary.");
Le("mem",["The garbage collector frees managed memory by itself. New objects start in generation 0, and survivors move to 1 and then 2. Objects of about 85,000 bytes or more go to the large object heap.",
"The collector doesn't know when to release files, sockets or database connections. That's what `IDisposable` is for, and `using` guarantees the call even when an exception is thrown.",
C(`await using var conn = new SqlConnection(cs);
await conn.OpenAsync(ct);
// disposed at the end of the scope`),
"Leaks in .NET are usually references you forgot: static collections, event handlers never unsubscribed, or caches with no limit."],
"Do you need a finalizer? Almost never. Only when your class directly owns an unmanaged resource, and a SafeHandle is usually better.");
Le("di",["ASP.NET Core has a built-in container. You register services at startup and ask for them in constructors.",
C(`builder.Services.AddSingleton<IClock, SystemClock>(); // one for the app
builder.Services.AddScoped<IOrderService, OrderService>(); // one per request
builder.Services.AddTransient<IMapper, Mapper>(); // new every time`),
"The classic bug is a captive dependency: a singleton that takes a scoped service in its constructor holds it forever. With a `DbContext` that means stale data and threading errors.",
"If a background service needs a scoped service, inject `IServiceScopeFactory` and create a scope for each unit of work."],
"Why is DbContext scoped? It tracks changes for one unit of work and isn't thread-safe.");
Le("pipe",["Every request passes through middleware in the order you add it, and the response comes back through in reverse. Each piece can act before, act after, or stop the request.",
C(`app.UseExceptionHandler("/error"); // first, so it catches everything
app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseRouting();
app.UseAuthentication(); // who are you?
app.UseAuthorization();  // may you do this?
app.MapControllers();`),
"Order bugs are common. Authorization before authentication means every user looks anonymous.",
"Middleware sees all requests. Filters run inside MVC and know about the action, its arguments and model state, so use them for action-specific concerns."],
"Where would you put a correlation ID? Early middleware, so that every later log line has it.");
Le("api",["Good answers here are about contracts. Use the right verb and status code, validate at the edge, and return DTOs, not EF entities.",
C(`app.MapPost("/orders", async (CreateOrder dto, IOrderService svc,
    CancellationToken ct) =>
{
    var order = await svc.CreateAsync(dto, ct);
    return Results.Created($"/orders/{order.Id}", order);
});`),
"GET, PUT and DELETE should be idempotent: repeating them leaves the same state. POST isn't, so for payments accept an idempotency key.",
"Know these codes: 200, 201, 204, 400 (bad input), 401 (not signed in), 403 (not allowed), 404, 409 (conflict), 429 (too many requests) and 500.",
"This is the most likely live coding task: a small CRUD endpoint with validation. Practice typing one from memory until it's boring."],
"PUT or PATCH? PUT replaces the whole resource and PATCH changes part of it.");
Le("sec",["Authentication proves who you are. Authorization decides what you may do. 401 means the first failed, and 403 means the second did.",
"A JWT is signed, not encrypted. Anyone holding it can read the claims, so never put secrets in it. Check the signature, issuer, audience and expiry. JWTs are hard to revoke, so keep them short-lived and use refresh tokens.",
C(`// Injection: input becomes part of the SQL
db.Users.FromSqlRaw("SELECT * FROM Users WHERE Name = '" + name + "'");

// Safe: input is sent as a parameter
db.Users.FromSql($"SELECT * FROM Users WHERE Name = {name}");`),
"Know the big three: SQL injection (use parameters), XSS (encode output) and CSRF (antiforgery tokens or SameSite cookies). Also check ownership: being signed in doesn't mean order 42 is yours."],
"Where do you keep secrets? User secrets in development and a vault or environment settings in production. Never in source control.");
Le("perf",["Measure before you change anything. Most slow web requests are slow queries, too many queries, or blocking calls.",
"`IMemoryCache` is fast but local to one server. A distributed cache such as Redis is shared, but adds a network hop. Either way the hard part is deciding when an entry is out of date.",
"Common wins: fix N+1 queries, add an index, page large lists, select only the columns you need, and move slow work such as email to a background queue.",
"Don't create an `HttpClient` per request. Use `IHttpClientFactory`, which reuses handlers and avoids running out of sockets."],
"What if a popular cache entry expires and 500 requests rebuild it at once? That's a cache stampede. Let one caller rebuild it, or refresh early.");
Le("join",["`INNER JOIN` keeps matches only. `LEFT JOIN` keeps every row on the left and fills NULLs on the right where nothing matches.",
C(`-- Customers with no orders
SELECT c.Name
FROM Customers c
LEFT JOIN Orders o ON o.CustomerId = c.Id
WHERE o.Id IS NULL;`),
"A frequent mistake is filtering the right-hand table in `WHERE`. `WHERE o.Total > 100` throws away the NULL rows and turns your left join into an inner join. Put that condition in the `ON` clause.",
"NULL means unknown, so `= NULL` is never true. Use `IS NULL`. And `NOT IN` returns nothing at all if the subquery contains a NULL. `NOT EXISTS` is safer."],
"UNION or UNION ALL? UNION removes duplicates, which costs work. Use UNION ALL unless you need that.");
Le("index",["A clustered index is the table itself, sorted by the key, so there can be only one. A nonclustered index is a separate copy of some columns that points back to the row.",
"A seek jumps to the matching rows. A scan reads everything. When an index lacks a column the query needs, SQL Server does a key lookup for each row, and `INCLUDE` can fix that.",
C(`-- Can't seek: the function hides the column
WHERE YEAR(OrderDate) = 2026

-- Can seek
WHERE OrderDate >= '20260101' AND OrderDate < '20270101'`),
"For \"this query is slow\", have a routine: get the actual execution plan, compare estimated and actual rows, look for scans and key lookups, check for functions or type conversions on columns, then consider an index. Say that indexes slow down writes."],
"Fast in SSMS but slow from the app? Suspect parameter sniffing: a plan cached for one value is bad for another. Different SET options can give the two separate plans.");
Le("tran",["ACID: all or nothing, valid state, isolated from others, and saved for good.",
"SQL Server's default level is READ COMMITTED. You never read uncommitted data, but the same query run twice can give different results. REPEATABLE READ and SERIALIZABLE prevent more and block more. SNAPSHOT reads a consistent version without blocking writers.",
C(`BEGIN TRY
  BEGIN TRAN;
  UPDATE Accounts SET Balance -= 50 WHERE Id = 1;
  UPDATE Accounts SET Balance += 50 WHERE Id = 2;
  COMMIT;
END TRY
BEGIN CATCH
  IF @@TRANCOUNT > 0 ROLLBACK;
  THROW;
END CATCH`),
"A deadlock is two sessions each waiting for what the other holds. SQL Server kills one with error 1205. Touch tables in the same order, keep transactions short, and retry."],
"What about NOLOCK? It allows dirty reads and can miss or repeat rows. It isn't a performance fix.");
Le("win",["`WHERE` filters rows before grouping and `HAVING` filters groups after.",
"A window function calculates across related rows without collapsing them. `ROW_NUMBER` always gives unique numbers, `RANK` leaves gaps after ties and `DENSE_RANK` doesn't.",
C(`-- Latest order per customer
WITH r AS (
  SELECT *, ROW_NUMBER() OVER (
    PARTITION BY CustomerId ORDER BY OrderDate DESC) AS rn
  FROM Orders)
SELECT * FROM r WHERE rn = 1;`),
"You can't use a window function in `WHERE` directly, which is why it goes in a CTE or subquery. This one pattern answers \"latest per group\", \"top N per group\" and \"remove duplicates\"."],
"What order does SQL logically run in? FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY. That's why WHERE can't see a SELECT alias.");
Le("ef",["EF Core tracks the entities it loads and works out the UPDATEs when you call `SaveChanges`. For read-only queries, `AsNoTracking()` skips that work.",
C(`// N+1: one query for orders, then one per order
foreach (var o in await db.Orders.ToListAsync())
    Console.WriteLine(o.Customer.Name); // lazy loading

// One query, and only the columns you need
var rows = await db.Orders
    .Select(o => new { o.Id, o.Customer.Name })
    .ToListAsync();`),
"`Include` loads related data up front. Including several collections multiplies the rows, and `AsSplitQuery` avoids that.",
"For two people editing the same row, add a `rowversion` column as a concurrency token. The second save throws `DbUpdateConcurrencyException`, and you decide what to do."],
"EF or Dapper? EF for most work and change tracking, and Dapper or raw SQL for a few hot or complicated queries. Many teams use both.");
Le("jsb",["`let` and `const` belong to their block. `var` belongs to the whole function and is hoisted as `undefined`.",
C(`for (var i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 3 3 3
for (let i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 0 1 2`),
"That example is also about closures: a function keeps access to the variables around it. With `var` all three callbacks share one `i`.",
"`===` compares without converting types. `this` depends on how a function is called, except in arrow functions, which take it from the surrounding scope."],
"`||` or `??`? `||` falls back on any falsy value, including 0 and an empty string. `??` falls back only on null and undefined.");
Le("jsa",["JavaScript runs your code on one thread. Finished promises go to the microtask queue, and timers and events go to the task queue. After the current code ends, all microtasks run before the next task.",
C(`console.log("A");
setTimeout(() => console.log("B"));
Promise.resolve().then(() => console.log("C"));
console.log("D"); // A D C B`),
"`await` in a loop runs one at a time. For independent calls use `Promise.all`. It rejects as soon as one fails, and `Promise.allSettled` waits for all of them.",
"`fetch` doesn't reject on a 404 or 500. Check `response.ok` yourself."],
"How is this different from C#? C# continuations can run on many threads. JavaScript's always return to the same one, so there are no data races, but one long loop freezes the page.");
Le("dom",["Events bubble from the element you clicked up through its parents. Event delegation puts one listener on a parent, which also covers items added later.",
C(`list.addEventListener("click", e => {
  const row = e.target.closest("li");
  if (row) select(row.dataset.id);
});`),
"Use `textContent` for user input. `innerHTML` parses it as HTML, which opens the door to XSS.",
"CORS is a browser rule. The server says which other origins may read its responses. It doesn't protect your API from tools like curl, so it isn't a replacement for authentication."],
"Where do you store a token? An HttpOnly cookie can't be read by scripts, but needs CSRF protection. localStorage can be read by any script on the page.");
Le("test",["Unit tests check one piece of logic quickly with no database or network. Integration tests check that the pieces work together.",
C(`public class OrdersApiTests(WebApplicationFactory<Program> f)
    : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public async Task Missing_order_returns_404()
    {
        var res = await f.CreateClient().GetAsync("/orders/999");
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }
}`),
"`WebApplicationFactory` runs your real pipeline in memory. EF's in-memory provider doesn't behave like SQL Server: it has no transactions and doesn't run raw SQL. Test queries against a real database, for example in a container.",
"Mock what you don't control, such as a payment gateway or the clock. If you mock everything, you only test your mocks."],
"How much coverage is enough? Talk about risk, not a number. Cover the logic that would hurt if it broke.");
Le("arch",["At mid-level nobody expects a planet-sized design. They want to see you ask questions, start simple and explain trade-offs.",
"A routine that works: 1) ask who uses it, how many, and what must never fail; 2) list the main operations; 3) sketch the data; 4) draw the simplest thing that works; 5) say what breaks first as it grows and what you'd do.",
"Useful tools to know: a queue for slow or unreliable work, a cache for repeated reads, idempotency so that retries are safe, retries with backoff and jitter, and a circuit breaker for a failing dependency.",
"Microservices let teams deploy separately, but you pay with network failures and harder debugging. A well-structured monolith is a respectable answer."],
"What would you do differently at ten times the traffic? Name the first bottleneck, usually the database, before you add anything.");
Le("ai",["Companies differ. Some ban AI in interviews, some allow it and watch how you use it. Ask the recruiter beforehand, and never use it secretly.",
"If it's allowed, they're judging your judgment. Say what you want before you prompt, read what comes back, and point out what's wrong with it. Accepting code you can't explain is the fastest way to fail.",
"AI-written .NET code often has the same faults: missing cancellation tokens, blocking calls, queries inside loops, SQL built from strings, swallowed exceptions, made-up APIs, and tests that only repeat the implementation.",
"Have an honest story ready: what you use it for, how you check it, and one time it was wrong."],
"\"Why hire you if AI writes code?\" Deciding what to build, spotting what's wrong and owning it in production is still the job.");
Le("star",["Use STAR: Situation and Task in two sentences, Action for most of the time, and Result with a number if you have one. Aim for under two minutes.",
"Say \"I\", not \"we\". They're hiring you, and want to know what you personally decided and did.",
"Prepare six stories and reuse them: a hard bug, a disagreement, a mistake, a tight deadline, something you improved, and a time you helped someone. Most questions fit one of them.",
"For the mistake, choose a real one. What they want to hear is how you handled it and what you changed afterward."],
"Always bring questions. Try \"What does the first 90 days look like?\" or \"How does a change get to production here?\"");

/* ================= C# ================= */
M("cs1","async",1,"What does `await` do to the current thread during a database call?",0,"Releases it to do other work until the result is ready",["Blocks it until the database returns a result","Starts a second thread that waits for the result","Raises its priority so the result arrives sooner"],"No thread sits waiting during true async I/O. The rest of the method runs as a continuation when the result arrives.");
M("cs2","async",2,"This runs in ASP.NET Core under heavy load. What is the main risk?",`public IActionResult Get(int id)
{
    var user = _repo.GetUserAsync(id).Result;
    return Ok(user);
}`,"Thread pool starvation, because each request blocks a thread",["A guaranteed deadlock, because the context is captured","A compile error, because Result needs an async method","Lost data, because the task may never be started"],"ASP.NET Core has no SynchronizationContext, so the classic deadlock doesn't apply. Blocking still ties up threads, and throughput collapses.",{k:"Find the bug"});
M("cs3","async",2,"Why should you avoid `async void` outside event handlers?",0,"Callers can't await it or catch its exceptions",["It always runs on the UI thread and freezes it","It returns before any of its code has started","It can't use await more than once in its body"],"An exception from async void is raised on the context or thread pool and can crash the process. Return `Task`.");
M("cs4","async",2,"Each call takes 1 second and they're independent. About how long does this take?",`var a = GetAAsync();
var b = GetBAsync();
var c = GetCAsync();
await Task.WhenAll(a, b, c);`,"About 1 second",["About 3 seconds","About 2 seconds","It depends on the CPU core count"],"All three are started before anything is awaited, so the waits overlap. Awaiting each call on its own line would take about 3.");
M("cs5","types",1,"What does this print?",`var a = new P { X = 1 };
var b = a;
b.X = 5;
Console.WriteLine(a.X);

struct P { public int X; }`,"1",["5","0","It doesn't compile"],"`P` is a struct, so `b = a` copies it. Change it to a class and the answer is 5.",{run:"cs"});
M("cs6","types",2,"What does this print?",`object a = 5;
object b = 5;
Console.WriteLine(a == b);
Console.WriteLine(a.Equals(b));`,"False True",["True True","False False","True False"],"Each 5 is boxed into its own object. `==` on `object` compares references, while `Equals` compares the value.",{run:"cs"});
M("cs7","types",2,"What does this print?",`var a = new Money(5, "USD");
var b = new Money(5, "USD");
Console.WriteLine(a == b);
Console.WriteLine(ReferenceEquals(a, b));

record Money(decimal Amount, string Currency);`,"True False",["True True","False False","False True"],"A record gets value equality, so equal contents compare equal. They're still two separate objects.",{run:"cs"});
M("cs8","types",1,"You join 50,000 strings in a loop with `+=`. What's the problem?",0,"Each step copies the whole string, so the work grows quadratically",["Strings have a fixed maximum length of 32,767 characters","The string pool fills up and starts dropping entries","The loop isn't thread-safe because strings are mutable"],"Strings are immutable, so every `+=` creates a new one. Use `StringBuilder` or `string.Join`.");
M("cs9","linq",2,"What does this print?",`var nums = new List<int> { 1, 2, 3 };
var q = nums.Where(n => n > 1);
nums.Add(4);
Console.WriteLine(q.Count());`,"3",["2","4","It throws an exception"],"`Where` is lazy. It runs at `Count()`, by which time the list contains 2, 3 and 4.",{run:"cs"});
M("cs10","linq",2,"What is the difference between `IEnumerable<T>` and `IQueryable<T>` with EF Core?",0,"IQueryable is translated to SQL, IEnumerable filters in memory",["IQueryable runs at once, IEnumerable waits until enumerated","IQueryable is for async code, IEnumerable is for sync code","IQueryable is read-only, IEnumerable allows adding items"],"IQueryable carries an expression tree the provider can translate. Switching to IEnumerable too early pulls every row into memory.");
M("cs11","linq",1,"Exactly one user should have this email, and a duplicate would be a serious bug. Which call fits best?",0,"`Single(u => u.Email == email)`",["`First(u => u.Email == email)`","`FirstOrDefault(u => u.Email == email)`","`Any(u => u.Email == email)`"],"`Single` throws when there are none or more than one, so bad data shows up at once instead of being hidden.");
M("cs12","linq",3,"What does this print?",`IEnumerable<int> Get()
{
    Console.Write("start ");
    yield return 1;
    Console.Write("middle ");
    yield return 2;
}
var items = Get();
Console.Write("before ");
Console.Write(items.First());`,"before start 1",["start before 1","before start middle 1","start middle before 1"],"An iterator runs nothing until it's enumerated, and `First()` stops at the first `yield return`.",{run:"cs"});
M("cs13","oop",2,"What does this print?",`Animal a = new Dog();
a.Speak();
a.Move();

class Animal {
    public virtual void Speak() => Console.WriteLine("animal");
    public void Move() => Console.WriteLine("walk");
}
class Dog : Animal {
    public override void Speak() => Console.WriteLine("dog");
    public new void Move() => Console.WriteLine("run");
}`,"dog walk",["dog run","animal walk","animal run"],"`override` uses the real type, so Dog speaks. `new` only hides the method, so the declared type `Animal` decides which `Move` runs.",{run:"cs"});
M("cs14","oop",1,"When is an abstract class a better choice than an interface?",0,"When related types should share code and state",["When a class needs to follow several contracts","When you want to swap implementations in tests","When the types have nothing else in common"],"Interfaces suit contracts, test seams and unrelated types. Abstract classes suit a family that shares implementation.");
M("cs15","mem",1,"What does a `using` statement guarantee?",0,"Dispose is called even if an exception is thrown",["The object's memory is freed at the closing brace","The garbage collector runs when the block ends","The object can't be changed inside the block"],"It compiles to try/finally with a call to `Dispose`. Memory itself is still reclaimed later by the garbage collector.");
M("cs16","mem",3,"Memory in a web app grows until it restarts. Which of these is the most likely cause?",`public class PriceService
{
    private static readonly Dictionary<string, Quote> _cache = new();

    public Quote Get(string key)
    {
        if (!_cache.TryGetValue(key, out var q))
            _cache[key] = q = Load(key);
        return q;
    }
}`,"The static dictionary never removes anything",["The class is missing a finalizer","TryGetValue boxes every key it checks","Load returns objects that can't be collected"],"A static field is always reachable, so everything in it stays alive. It's also not thread-safe. Use `IMemoryCache` with an expiry and a size limit.",{k:"Find the bug"});
M("cs17","mem",2,"What's wrong with this error handling?",`catch (Exception ex)
{
    _log.LogError(ex, "Save failed");
    throw ex;
}`,"`throw ex` resets the stack trace; use `throw` alone",["Exceptions can't be logged before they're thrown again","Catching Exception doesn't catch any database errors","`throw ex` swallows the error, so the caller sees nothing"],"Plain `throw;` keeps the original stack trace. With `throw ex` the trace starts again from this line.",{k:"Find the bug"});
M("cs18","async",3,"An AI assistant wrote this for a singleton service. What is the most serious problem?",`private int _count;

public async Task HandleAsync(Message m)
{
    await _store.SaveAsync(m);
    _count++;
}`,"`_count++` isn't atomic, so concurrent calls lose updates",["`_count` must be static to be shared between requests","Incrementing after an await always throws an exception","SaveAsync should be wrapped in Task.Run to be async"],"A singleton is shared by all requests, and `++` is a read, an add and a write. Use `Interlocked.Increment(ref _count)`.",{k:"Review the AI's code"});
Say("cs20","async",2,"Explain async and await as you would to a junior developer. Why does it matter in a web API?",["The thread is released while waiting for I/O","The rest of the method continues when the result arrives","It helps scalability, not the speed of one request","Go async all the way and avoid .Result and .Wait()","For CPU-heavy work it gives no such benefit"],"When a request waits on a database or another service, the thread has nothing to do. With await we hand that thread back so it can serve other requests, and the rest of the method continues once the result is ready. One request isn't faster, but the server handles many more at once. It has to be async all the way down, because one blocking .Result ties up a thread again.",["What happens if you call .Result?","How do you run three calls at the same time?"]);
Say("cs21","mem",2,"How does garbage collection work in .NET, and when do you still have to clean up yourself?",["Objects nobody can reach are collected","Generations 0, 1 and 2; most objects die young","Large objects go to the large object heap","IDisposable is for connections, files and sockets","Leaks come from statics, events and unbounded caches"],"The GC finds objects that can no longer be reached and frees them. New objects start in generation 0, which is collected often and cheaply, and survivors are promoted. It handles memory only, so for connections, files and sockets I use IDisposable with using. When I've seen leaks, it's been something still holding a reference, such as a static dictionary or an event handler.",["What is the large object heap?","How would you find a memory leak in production?"]);
Say("cs22","types",2,"What are the differences between a class, a struct and a record?",["Class is a reference type and struct is a value type","Assigning a struct copies the data","A record gives value equality and with-expressions","Records suit DTOs and immutable data","Structs should be small and immutable"],"A class is a reference type, so two variables can point to the same object. A struct is a value type and gets copied, so I'd keep it small and immutable. A record is a class by default, but the compiler generates value equality and supports with-expressions, which makes it a good fit for DTOs and messages. There's also record struct if I want both.",["Where is a struct stored?","What is boxing?"]);
Say("cs23","oop",2,"Pick one SOLID principle and tell me about a time it changed your code.",["Names one principle and explains it simply","Gives a real example","Says what was wrong before","Says what got better, such as testing or changes","Knows when it would be overkill"],"I'll take single responsibility. We had an order service that validated, saved, sent email and built a PDF, so every change risked breaking something else and it was hard to test. I moved email and PDF creation behind their own interfaces. Tests became simple, and when the email provider changed we touched one class. I wouldn't split a 30-line class just to follow the rule. (Swap in your own example.)",["Can you take SOLID too far?","How does dependency inversion relate to DI?"]);

/* ================= ASP.NET CORE ================= */
M("web1","di",1,"Which lifetime does `AddDbContext` use by default?",0,"Scoped",["Singleton","Transient","Pooled"],"One DbContext per request gives you one unit of work. It isn't thread-safe, so it must not be shared across requests.");
M("web2","di",3,"What goes wrong here?",`builder.Services.AddDbContext<AppDb>(o => o.UseSqlServer(cs));
builder.Services.AddSingleton<ReportCache>();

public class ReportCache(AppDb db) { /* uses db */ }`,"A singleton captures a scoped DbContext and keeps it forever",["ReportCache must be registered before AddDbContext is called","A singleton can't have any constructor parameters","AppDb is created twice, once for each registration"],"That's a captive dependency. In Development the scope check throws an error. Inject `IServiceScopeFactory` or `IDbContextFactory` instead.",{k:"Find the bug"});
M("web3","di",2,"A `BackgroundService` needs a scoped service. What should you do?",0,"Inject IServiceScopeFactory and create a scope per unit of work",["Register the background service itself as a scoped service","Pass the scoped service through a static property at startup","Change the scoped service to a singleton so it can be injected"],"Hosted services are singletons, with no request scope. Create a scope, resolve what you need, then dispose it.");
M("web4","pipe",2,"Signed-in users get 401 on every protected endpoint. Why?",`app.UseRouting();
app.UseAuthorization();
app.UseAuthentication();
app.MapControllers();`,"Authorization runs before authentication has set the user",["UseRouting must come after both of the auth calls","MapControllers must come before the auth calls","UseAuthentication isn't allowed after UseRouting"],"Middleware runs in the order you add it. Put `UseAuthentication` before `UseAuthorization`.",{k:"Find the bug"});
M("web5","pipe",2,"You need to log the duration of every request, including static files. What fits best?",0,"Middleware near the start of the pipeline",["An action filter registered globally","A base controller that all controllers inherit","A model binder that records the start time"],"Filters and controllers only see MVC requests. Early middleware wraps everything.");
M("web6","api",1,"A user is signed in but isn't allowed to delete this order. Which status code fits?",0,"403 Forbidden",["401 Unauthorized","400 Bad Request","409 Conflict"],"401 means we don't know who you are. 403 means we do, and the answer is no. Some APIs return 404 so they don't reveal that the item exists.");
M("web7","api",2,"Which method is normally NOT idempotent?",0,"POST",["PUT","DELETE","GET"],"Sending the same POST twice usually creates two things. That's why payment APIs accept an idempotency key.");
M("web8","api",2,"What is the main reason to return DTOs and not EF entities from an API?",0,"The API contract stays separate from the database model",["EF entities can't be converted to JSON by the framework","DTOs are always faster to load from the database","Controllers are only able to return record types"],"Entities can leak private fields, cause reference loops, and turn any database change into a breaking API change.");
M("web9","api",2,"What does `[ApiController]` do when the posted model is invalid?",0,"Returns a 400 with the validation errors automatically",["Calls the action with a null model for you to check","Throws a ValidationException for middleware to handle","Returns a 422 with an empty body to the caller"],"You no longer need the `if (!ModelState.IsValid)` check. The response uses the standard problem details format.");
M("web10","sec",2,"What is true about a standard signed JWT?",0,"Anyone who has it can read it, but not change it unnoticed",["Only the server that holds the signing key can read it","It's encrypted, so it's safe to put passwords inside","The server can cancel it at any time by default"],"The payload is only Base64Url-encoded. The signature shows tampering but hides nothing. Keep tokens short-lived, because revoking them takes extra work.");
M("web11","sec",2,"An AI assistant wrote this endpoint. What is the most serious problem?",`[Authorize]
[HttpGet("orders/{id}")]
public async Task<IActionResult> Get(int id, CancellationToken ct)
{
    var order = await _db.Orders.FindAsync([id], ct);
    return order is null ? NotFound() : Ok(order);
}`,"Any signed-in user can read any other user's order",["FindAsync is open to SQL injection through the id","NotFound should be an Unauthorized response here","The id must be a string to be used in a route"],"`[Authorize]` only checks that someone is signed in. Filter by the current user's ID too. This is one of the most common API flaws in the real world.",{k:"Review the AI's code"});
M("web12","sec",1,"Which of these is open to SQL injection?",0,"`FromSqlRaw(\"... WHERE Name = '\" + name + \"'\")`",["`FromSql($\"... WHERE Name = {name}\")`","`Where(u => u.Name == name)`","`FromSqlRaw(\"... WHERE Name = {0}\", name)`"],"The first builds SQL from the input. The others send `name` as a parameter, including the interpolated `FromSql`.");
M("web13","perf",2,"Under load this service fails with socket errors. Why?",`public async Task<string> GetRateAsync()
{
    using var http = new HttpClient();
    return await http.GetStringAsync(_url);
}`,"A new HttpClient per call uses up the available sockets",["GetStringAsync doesn't support more than one caller","`using` disposes the client before the call completes","HttpClient needs a static URL to reuse connections"],"Closed connections linger in TIME_WAIT. Use `IHttpClientFactory`, or one long-lived client with `PooledConnectionLifetime` set.",{k:"Find the bug"});
M("web14","perf",2,"Your app moves from one server to three. What happens to data in `IMemoryCache`?",0,"Each server has its own copy, and they can disagree",["It's shared between the servers automatically","It stops working and throws on every read","Only the first server is able to write to it"],"Memory cache is per process. Use a distributed cache such as Redis when servers must agree.");
M("web15","api",1,"What does the `CancellationToken` parameter on an action give you?",0,"A signal that the client has gone away, so work can stop",["A time limit that ends every request after 30 seconds","A way for the server to cancel the client's request","A token that proves that the request was authorized"],"It's linked to `HttpContext.RequestAborted`. Pass it on to EF and HttpClient calls so that they stop too.");
M("web16","pipe",2,"How does ASP.NET Core differ from classic ASP.NET MVC on .NET Framework?",0,"It's cross-platform, with built-in DI and a middleware pipeline",["It runs only inside IIS but supports newer versions of C#","It replaces controllers with Razor Pages in every project","It needs Web.config for settings, but no longer Global.asax"],"Settings come from appsettings.json, environment variables and other sources. Startup code in Program.cs replaces Global.asax, and Kestrel is the web server.");
Say("web20","di",2,"Explain the three service lifetimes, with an example of each and a bug they can cause.",["Singleton: one for the whole app","Scoped: one per request, such as DbContext","Transient: a new one each time","Captive dependency: a singleton holding a scoped service","Singletons must be thread-safe"],"Singleton is one instance for the app, for example a clock or a cache. Scoped is one per request, and DbContext is the classic case. Transient is a new one each time, for light stateless helpers. The bug to know is a captive dependency: inject a scoped DbContext into a singleton and it lives forever, giving stale data and threading errors. I'd use a scope factory there.",["How would a background job use a DbContext?","How do you find a captive dependency?"]);
Say("web21","pipe",2,"Walk me through what happens from a request reaching your ASP.NET Core app to the response.",["Kestrel receives it, often behind a proxy","Middleware runs in order","Routing picks the endpoint","Authentication, then authorization","Model binding, validation, then the action","The response goes back through the middleware"],"Kestrel accepts the request, usually behind IIS, nginx or a load balancer. It then goes through middleware in order: exception handling, HTTPS, static files, routing, authentication and authorization. The endpoint's parameters are bound and validated, the services are resolved from DI, and the action runs. The result is serialized and the response travels back out through the same middleware.",["Middleware or filter: how do you choose?","Where do you handle exceptions?"]);
Say("web22","api",2,"Design a REST endpoint for creating an order. What do you think about?",["POST to /orders, returning 201 with a location","A DTO with validation, returning 400","Authentication and ownership","A transaction around the order and its lines","Idempotency when the client retries","Logging and useful errors"],"It's POST /orders with a request DTO, not the entity. I validate it and return 400 with details if it's wrong. The customer ID comes from the signed-in user, never from the body. The order and its lines are saved in one transaction, and I return 201 with the new URL. Clients retry on timeouts, so I'd accept an idempotency key to avoid duplicates, and I'd send the confirmation email from a queue.",["What if the email fails?","How would you version this API?"]);
Say("web23","sec",2,"How do authentication and authorization work in an API you've built?",["Who you are versus what you may do","Cookie or JWT, and why","Token checks: signature, issuer, audience, expiry","Roles or policies","Checking ownership of the data","Where the secrets are stored"],"Authentication confirms who the caller is and authorization decides what they may do. For a browser app on the same site I'd use an HttpOnly cookie. For a separate client or service, a short-lived JWT, checking its signature, issuer, audience and expiry. Then I use policies for permissions, plus a check that the record belongs to the user, because a valid login isn't enough.",["How do you log someone out with a JWT?","401 or 403?"]);
Say("web24","perf",3,"An endpoint that took 200 ms now takes 5 seconds. How do you find out why?",["Ask what changed, and since when","Check whether it affects everyone or some","Use logs, traces or metrics to find the slow part","Look at the SQL: count, plan and blocking","Fix, then measure again","Add an alert so you notice sooner"],"First I'd ask when it started and what changed: a release, data growth or traffic. Then I'd use tracing to see where the time goes. It's usually the database, so I'd look at how many queries run and their actual plans, and check for blocking. If it isn't, I'd look at external calls and thread pool starvation. I'd fix one thing, measure again, and add an alert.",["The query is fast in SSMS. Now what?","What if it only happens at 9 a.m.?"]);

/* ================= SQL / EF ================= */
M("sql1","join",1,"You want every customer, including those who have no orders. Which join?",0,"`Customers LEFT JOIN Orders`",["`Customers INNER JOIN Orders`","`Customers RIGHT JOIN Orders`","`Customers CROSS JOIN Orders`"],"LEFT JOIN keeps every row from the left table and fills the order columns with NULL when there's no match.");
M("sql2","join",2,"Customers with no orders are missing from the result. Why?",`SELECT c.Name, o.Total
FROM Customers c
LEFT JOIN Orders o ON o.CustomerId = c.Id
WHERE o.Total > 100;`,"The WHERE clause removes the rows where Total is NULL",["LEFT JOIN only works when the tables are the same size","The ON clause must list the Customers column first","A LEFT JOIN needs a GROUP BY to keep unmatched rows"],"Move the condition into the join: `ON o.CustomerId = c.Id AND o.Total > 100`.",{k:"Find the bug"});
M("sql3","join",3,"`Orders.CustomerId` contains one NULL. How many rows does this return?",`SELECT Name FROM Customers
WHERE Id NOT IN (SELECT CustomerId FROM Orders);`,"None",["Every customer without an order","Every customer in the table","It fails with an error"],"`Id <> NULL` is unknown, so the whole test is never true. Use `NOT EXISTS`.");
M("sql4","join",1,"What is the difference between UNION and UNION ALL?",0,"UNION removes duplicate rows, UNION ALL keeps them",["UNION ALL sorts the result, UNION leaves it unsorted","UNION joins columns, UNION ALL joins rows","UNION ALL allows different column counts, UNION doesn't"],"Removing duplicates costs extra work, so use UNION ALL when duplicates can't happen or don't matter.");
M("sql5","index",2,"`OrderDate` is indexed. Which filter can use an index seek?",0,"`OrderDate >= '20260101' AND OrderDate < '20270101'`",["`YEAR(OrderDate) = 2026`","`CONVERT(varchar(4), OrderDate, 112) = '2026'`","`DATEADD(year, 1, OrderDate) >= '20270101'`"],"Wrapping the column in a function hides it from the index. Leave the column alone and change the other side. (Casting to `date` is a special case that SQL Server can still seek on.)");
M("sql6","index",1,"How many clustered indexes can a table have?",0,"One",["One per column","Up to 16","As many as you like"],"The clustered index is the order the table's rows are stored in, so there can be only one. You can have many nonclustered indexes.");
M("sql7","index",3,"The plan shows an index seek and an expensive key lookup. What usually helps?",`SELECT Id, OrderDate, Total
FROM Orders WHERE CustomerId = @id;
-- index on (CustomerId), clustered on Id`,"Add `INCLUDE (OrderDate, Total)` to the index",["Drop the index so that the table is scanned","Add a second index on `(Total, OrderDate)`","Wrap CustomerId in ISNULL inside the filter"],"The index finds the rows, but lacks two columns, so each row needs a trip to the clustered index. Including them makes it a covering index.");
M("sql8","index",2,"What is the main cost of adding more indexes?",0,"Inserts, updates and deletes get slower",["Reads on the clustered index get slower","Foreign keys can no longer be enforced","The table is locked during every read"],"Every write must also update each affected index. They take up space too, so remove the ones nobody uses.");
M("sql9","index",3,"A procedure is fast for most customers but very slow for one large customer. What's the likely cause?",0,"Parameter sniffing: the cached plan suits a different value",["Table variables: the server can't cache them in memory","Page splits: the large customer's rows are out of order","Recompilation: the plan is rebuilt for every customer"],"The plan was built for the first value it saw. Options include `OPTION (RECOMPILE)`, `OPTIMIZE FOR`, better indexes or statistics, or forcing a plan in Query Store.");
M("sql10","tran",2,"What is SQL Server's default isolation level?",0,"READ COMMITTED",["READ UNCOMMITTED","REPEATABLE READ","SERIALIZABLE"],"You never see uncommitted data, but running the same query twice in a transaction can give different results. Azure SQL Database uses the row-versioning version of it by default.");
M("sql11","tran",2,"A colleague adds `WITH (NOLOCK)` to speed up a financial report. What's the risk?",0,"It can read uncommitted, missing or duplicate rows",["It locks the whole table until the report finishes","It removes the table's indexes while it's running","It rolls back other users' open transactions"],"NOLOCK is READ UNCOMMITTED. If readers block writers, look at READ COMMITTED SNAPSHOT.");
M("sql12","tran",2,"What is the best way to make deadlocks less likely?",0,"Access tables in the same order and keep transactions short",["Increase the command timeout so that both can finish","Use SERIALIZABLE so transactions run one after another","Put each statement in its own nested transaction"],"SERIALIZABLE usually makes it worse by locking more. You should also catch error 1205 and retry.");
M("sql13","win",1,"You want departments with more than 5 employees. Where does the condition go?",`SELECT Dept, COUNT(*)
FROM Employees
GROUP BY Dept`,"`HAVING COUNT(*) > 5`",["`WHERE COUNT(*) > 5`","`ON COUNT(*) > 5`","`ORDER BY COUNT(*) > 5`"],"WHERE runs before the groups exist. HAVING filters groups after they're counted.");
M("sql14","win",2,"Salaries are 100, 100 and 90, highest first. What do RANK and DENSE_RANK give the third row?",0,"RANK gives 3, DENSE_RANK gives 2",["RANK gives 2, DENSE_RANK gives 3","Both of them give 3","Both of them give 2"],"RANK leaves a gap after a tie and DENSE_RANK doesn't. ROW_NUMBER would give 1, 2 and 3.");
M("sql15","win",2,"Why does this query fail?",`SELECT Name, Salary * 12 AS Yearly
FROM Employees
WHERE Yearly > 100000;`,"WHERE runs before SELECT, so the alias doesn't exist yet",["An alias can't be used for a calculated column","Yearly is a reserved word and needs square brackets","WHERE can't compare numbers with more than 5 digits"],"Repeat the expression or use a CTE. ORDER BY can use the alias, because it runs last.",{k:"Find the bug"});
M("sql16","win",1,"What does `COUNT(Email)` count when some emails are NULL?",0,"Only the rows where Email isn't NULL",["Every row, including the ones with NULL","Only the number of different emails","It returns NULL if any email is NULL"],"`COUNT(*)` counts every row and `COUNT(DISTINCT Email)` counts different values.");
M("sql17","ef",2,"There are 100 orders and lazy loading is on. How many queries can this run?",`var orders = await db.Orders.ToListAsync();
foreach (var o in orders)
    Console.WriteLine(o.Customer.Name);`,"Up to 101",["1","2","Exactly 200"],"One for the orders, plus up to one per order for its customer. That's the N+1 problem. Use `Include` or project with `Select`.",{k:"Find the bug"});
M("sql18","ef",1,"When should you use `AsNoTracking()`?",0,"When you only read the data and won't save changes",["When you want EF to skip loading related entities","When you update many rows in one transaction","When the table doesn't have a primary key"],"It skips change tracking, so it uses less memory and time. Changes made to those objects won't be saved.");
M("sql19","ef",3,"An AI assistant wrote this. What is the most serious problem?",`public async Task<List<Order>> SearchAsync(string term)
{
    var all = await _db.Orders.ToListAsync();
    return all.Where(o => o.Reference.Contains(term)).ToList();
}`,"It loads the whole table and then filters in memory",["Contains can't be used on a string in a LINQ query","It must call SaveChangesAsync before returning","Where should be called WhereAsync in async code"],"Put the `Where` before `ToListAsync` so that SQL Server does the filtering. Then add paging, `AsNoTracking` and a cancellation token.",{k:"Review the AI's code"});
M("sql20","ef",2,"Two people edit the same record at once. How do you stop the second save from silently overwriting the first?",0,"Add a rowversion column and use it as a concurrency token",["Call AsNoTracking before loading the record for editing","Make the DbContext a singleton that both users share","Use a clustered index on the record's last-changed date"],"EF adds the old version to the WHERE clause. If no row matches, it throws `DbUpdateConcurrencyException`, and you can show the user what changed.");
M("sql21","join",2,"What is the difference between DELETE and TRUNCATE in SQL Server?",0,"DELETE can filter rows, TRUNCATE empties the whole table",["TRUNCATE can't be rolled back, DELETE always can","DELETE resets the identity value, TRUNCATE keeps it","TRUNCATE fires delete triggers, DELETE doesn't"],"It's the other way round for identity and triggers. And the popular claim is wrong: in SQL Server you can roll back a TRUNCATE inside a transaction.");
Say("sql30","index",2,"This query is slow on a table with millions of rows. What do you do?",["Look at the actual execution plan","Compare estimated and actual rows","Look for scans, key lookups and big sorts","Check for functions or conversions on columns","Consider an index, and its cost for writes","Measure before and after"],"I start with the actual execution plan and the logical reads. I look for scans where I'd expect a seek, key lookups, and big differences between estimated and actual rows, which point to stale statistics. Then I check whether the query itself is the problem, such as a function on a column or SELECT *. If it needs an index I'd design a covering one, mention the cost to writes, and measure again.",["What is a covering index?","It's fast in SSMS but slow in the app. Why?"]);
Say("sql31","index",2,"Explain clustered and nonclustered indexes.",["Clustered is the table itself, in key order","Only one clustered index per table","Nonclustered is a separate structure pointing back","Key lookups and INCLUDE columns","A good clustered key is narrow, unique and increasing"],"The clustered index is the table: the rows are stored in that order, so there's only one. A nonclustered index is a separate, smaller copy of certain columns with a pointer back to the row, like the index of a book. If it lacks a column, SQL Server does a key lookup, and INCLUDE avoids that. For the clustered key I like something narrow, unique and increasing, such as an identity.",["Is a GUID a good clustered key?","What is a heap?"]);
Say("sql32","tran",3,"What is a deadlock, and how have you dealt with one?",["Two sessions each wait for the other's lock","SQL Server kills one, error 1205","Use the deadlock graph to see what's involved","Same table order, short transactions, better indexes","Retry the one that was killed"],"It's when two transactions each hold a lock the other needs. SQL Server notices and kills one with error 1205. I'd get the deadlock graph from the system health session to see which statements and locks are involved. Usual fixes are touching tables in the same order, shortening the transaction, and adding an index so that fewer rows are locked. I'd also retry, because you can't rule them out completely.",["How is that different from blocking?","Would snapshot isolation help?"]);
Say("sql33","ef",2,"What is the N+1 problem, and how do you find and fix it?",["One query for the list, then one per item","Often caused by lazy loading in a loop","Find it by logging SQL or counting queries","Fix with Include or a Select projection","Know that too many Includes multiply rows"],"You load a list with one query and then run another query for every item, so 100 orders become 101 queries. It's easy to miss in development with ten rows. I find it by logging the SQL or looking at a trace. Usually I fix it with a Select that fetches just what the page needs, or an Include. With several collections I'd use AsSplitQuery so the rows don't multiply.",["Include or Select?","When would you use Dapper?"]);
Say("sql34","win",2,"How would you find and remove duplicate rows, keeping the newest?",["GROUP BY with HAVING COUNT(*) > 1 to find them","ROW_NUMBER partitioned by the duplicate columns","Order by date descending, and delete where it's above 1","Check with a SELECT first, inside a transaction","Add a unique constraint so it can't happen again"],"I'd find them with GROUP BY and HAVING COUNT(*) > 1. To remove them I'd use a CTE with ROW_NUMBER, partitioned by the columns that make a duplicate and ordered by date descending, and delete where the row number is above 1. I'd run it as a SELECT first, then inside a transaction. Then I'd fix the cause and add a unique constraint.",["What if other tables point to the duplicates?","How would you do it for 50 million rows?"]);
Say("sql35","ef",2,"When do you use EF Core, and when do you write stored procedures or raw SQL?",["EF for everyday reads and writes","Raw SQL, Dapper or procedures for heavy or complex queries","Bulk work is better done in sets","Trade-offs: testing, versioning, team skills","Not dogmatic: many teams mix them"],"EF is my default, because it's quick to build with, type-safe and easy to change. For a complicated report, a hot path or a large batch update, I'd write SQL and look at the plan. Stored procedures make sense where several apps share the logic or the DBAs control access, but they're harder to version and test. I've used both, and I'd follow what the team already does well.",["How do you handle migrations in production?","What does ExecuteUpdate do?"]);

/* ================= JAVASCRIPT ================= */
M("js1","jsa",2,"What does this log?",`console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
console.log(4);`,"1 4 3 2",["1 2 3 4","1 4 2 3","1 3 4 2"],"Synchronous code first, then microtasks (promises), then tasks (timers).",{run:"js"});
M("js2","jsb",2,"What does this log?",`for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}`,"3 3 3",["0 1 2","1 2 3","undefined undefined undefined"],"`var` creates one shared variable, which is 3 by the time the timers run. With `let` you'd get 0 1 2.",{run:"js"});
M("js3","jsb",1,"Which of these is true?",0,"`null == undefined`",["`null === undefined`","`NaN === NaN`","`[] === []`"],"Loose equality treats null and undefined as equal. NaN never equals itself, and two arrays are two different objects.");
M("js4","jsb",2,"What does this log?",`const settings = { retries: 0 };
console.log(settings.retries || 3);
console.log(settings.retries ?? 3);`,"3 0",["0 0","3 3","0 3"],"0 is falsy, so `||` replaces it. `??` only replaces null and undefined. This is a common real-world bug.",{run:"js"});
M("js5","jsb",2,"What does this log?",`const a = { n: 1, inner: { n: 1 } };
const b = { ...a };
b.n = 2;
b.inner.n = 2;
console.log(a.n, a.inner.n);`,"1 2",["1 1","2 2","2 1"],"Spread makes a shallow copy. The top-level value is copied, but `inner` is still the same object. `structuredClone` copies everything.",{run:"js"});
M("js6","jsa",2,"The server returns a 500. What happens?",`try {
  const res = await fetch("/api/orders");
  const data = await res.json();
  show(data);
} catch {
  showError();
}`,"fetch succeeds, so showError may never run",["fetch rejects, so showError always runs","fetch retries the request before it rejects","res is undefined, so res.json() throws an error"],"`fetch` only rejects on network failure. Add `if (!res.ok) throw new Error(res.status)`.",{k:"Find the bug"});
M("js7","jsa",2,"An AI assistant wrote this. The 20 calls don't depend on each other. What would you change?",`const users = [];
for (const id of ids) {
  users.push(await getUser(id));
}`,"Use `Promise.all` so that the calls overlap",["Use `forEach` with an async callback","Remove `await` and push the results directly","Use `setTimeout` to start each of the calls"],"The loop waits for each call before starting the next. `forEach` wouldn't wait at all. For thousands of calls, limit how many run at once.",{k:"Review the AI's code"});
M("js8","dom",1,"Rows are added to a table after the page loads. What's the simplest way to handle clicks on all of them?",0,"One listener on the table that checks what was clicked",["A listener added to every row when the page loads","A timer that looks for new rows and adds listeners","An inline onclick that reloads the page each time"],"Clicks bubble up to the table. That's event delegation, and it covers rows added later.");
M("js9","dom",2,"What is the risk in this line?",0,"`el.innerHTML = comment` can run a script from the comment",["`el.textContent = comment` can run a script too","`el.innerHTML` is blocked in all modern browsers","`el.innerHTML` always removes the element's parent"],"User input parsed as HTML is an XSS hole. Use `textContent`, or sanitize it if you really need HTML.",{code:"el.innerHTML = comment;"});
M("js10","dom",2,"The browser blocks a call to your API with a CORS error, but Postman works. Why?",0,"CORS is enforced by browsers, not by Postman",["Postman adds the missing CORS headers to the response","The API only accepts requests sent by Postman","The browser can't send JSON to another domain"],"The API must send headers allowing your site's origin. In ASP.NET Core that's `AddCors` and `UseCors` with a specific origin.");
M("js11","jsb",3,"What does this log?",`const user = {
  name: "Ana",
  hi() { return this.name; },
  bye: () => typeof this
};
const f = user.hi;
console.log(user.hi());
console.log(f === user.hi);`,"Ana true",["Ana false","undefined true","undefined false"],"Called as `user.hi()`, `this` is user. `f` is the same function, but calling `f()` alone would lose `this`.",{run:"js"});
M("js12","jsb",1,"What does this log?",`const nums = [10, 9, 1];
nums.sort();
console.log(nums.join(" "));`,"1 10 9",["1 9 10","10 9 1","9 10 1"],"The default sort compares as text, so \"10\" comes before \"9\". Use `nums.sort((a, b) => a - b)`.",{run:"js"});
Say("js20","jsb",2,"What is a closure, and where have you used one?",["A function that remembers variables from where it was created","They stay available after the outer function ends","A real use: a debounce, a counter or an event handler","Knows the var-in-a-loop problem","Can keep memory alive"],"A closure is a function together with the variables around it, which it can still use after the outer function has finished. I use them for things like debounce, where the inner function remembers the timer, and for event handlers. The classic trap is var in a loop, where every callback shares the same variable. let fixes that.",["Write a debounce function.","How can closures leak memory?"]);
Say("js21","jsa",2,"How does async work in JavaScript when there's only one thread?",["One call stack and an event loop","The browser handles I/O and timers outside your code","Promises are microtasks and run before timers","A long loop freezes the page","Compare it with C#, where other threads can continue"],"My code runs on a single thread. When I call fetch or set a timer, the browser does the waiting and queues a callback when it's done. The event loop runs that once the current code has finished, and promise callbacks go before timers. So waiting doesn't block, but a heavy loop does. Unlike C#, the code after an await always continues on the same thread.",["What does Promise.all do if one call fails?","What would you do with heavy CPU work?"]);

/* ================= DESIGN, TESTING, AI ================= */
M("des1","test",2,"What does `WebApplicationFactory` let you test?",0,"Your real app pipeline in memory, over HTTP",["One class at a time with all dependencies mocked","The browser interface with recorded clicks","The SQL Server query plans of each endpoint"],"It hosts the app in the test process, with real routing, DI, filters and serialization. You can replace single services, such as a payment gateway.");
M("des2","test",2,"Why can tests that use EF Core's in-memory provider pass when production fails?",0,"It doesn't enforce relational rules or translate to SQL",["It runs every query twice and hides the slow ones","It limits each table to 100 rows during a test","It needs a separate license to check constraints"],"There are no real transactions or foreign key checks, and LINQ that can't become SQL still works. Use a real database for data tests.");
M("des3","test",2,"An AI assistant wrote this test. What's wrong with it?",`[Fact]
public void Total_is_correct()
{
    var svc = new Mock<IOrderService>();
    svc.Setup(s => s.Total(5)).Returns(50);
    Assert.Equal(50, svc.Object.Total(5));
}`,"It tests the mock, not any real code",["Setup must be called after the assertion","A Fact can't be used with a mocked service","Total should return a string to be compared"],"It would pass even if the real service were deleted. Create the real class and mock only its dependencies.",{k:"Review the AI's code"});
M("des4","arch",2,"Sending an email makes your checkout slow and sometimes fails. What's the best improvement?",0,"Save the order, then send the email from a queue",["Send the email first, then save the order after it","Retry the email in the request until it succeeds","Raise the request timeout so that the email can finish"],"The user doesn't need to wait for the email. A queue with retries copes when the mail server is down.");
M("des5","arch",3,"A queue may deliver the same message twice. How should the handler cope?",0,"Be idempotent, for example by recording processed message IDs",["Ignore every message that arrives within a minute of another","Lock the queue so only one message is handled per day","Delete the message from the queue before it's processed"],"Most queues promise at-least-once delivery. Deleting first risks losing the message when the handler fails.");
M("des6","arch",2,"What is a good reason to choose microservices over a monolith?",0,"Several teams need to deploy independently",["The code will be simpler to debug locally","Calls between modules will become faster","Transactions across modules will be easier"],"The other three get harder. Network calls fail, debugging spans services, and you lose the simple database transaction.");
M("des7","arch",2,"A downstream service is struggling. Which retry approach is best?",0,"A few retries with growing, slightly random delays",["Retry at once until the call finally succeeds","Retry every second on the second for an hour","Send three copies at once and use the first reply"],"Backoff gives it time to recover, and random jitter stops all clients from retrying at the same moment. Add a circuit breaker for longer outages.");
Say("des20","test",2,"How do you decide what to test, and at what level?",["Unit tests for logic, integration tests for wiring","Start with what's risky or often changes","Mock external things, not everything","Use a real database for queries","A test for each bug you fix"],"I start with risk: calculations, permissions and anything involving money. Pure logic gets fast unit tests. For endpoints I use WebApplicationFactory with a real database in a container, because that catches mapping, auth and SQL problems. I mock external services, but not my own classes everywhere. When I fix a bug, I write the failing test first.",["What's a flaky test, and what do you do?","How much coverage do you want?"]);
Say("des21","arch",3,"Design a URL shortener. Talk me through it.",["Asks about traffic, expiry and custom links","Two operations: create and redirect","Table with a unique short code and the long URL","How codes are made, and collisions","Reads far outnumber writes, so cache them","What breaks first as it grows"],"First I'd ask about volume, expiry and custom codes. There are two operations: POST a long URL and get a code, and GET the code and redirect. I'd store code, URL and created date, with a unique index on the code. The code can be the identity value in base 62, or random with a retry on collision. Reads dominate, so I'd cache popular links. I'd start with one app and SQL Server, and record clicks through a queue.",["301 or 302?","How would you stop abuse?"]);
Say("des22","arch",2,"You join a team with a 10-year-old ASP.NET application. How do you improve it without breaking it?",["Understand it first: users, logs, pain points","Add tests around the parts you change","Small steps, not a big rewrite","Move piece by piece, for example behind a proxy","Tie it to business value"],"I'd avoid a rewrite. First I'd learn what hurts most: bugs, slow releases or an unsupported framework. Then I'd get builds and deployments automated, and add tests around whatever I'm about to change. To move to ASP.NET Core I'd go piece by piece, with a proxy such as YARP sending some routes to the new app. Every step should ship and be worth something by itself.",["How do you convince a manager?","What would make you choose a rewrite?"]);
Say("des23","ai",2,"How do you use AI tools in your work, and how do you make sure the code is right?",["Gives specific uses","Reads and understands everything before committing","Runs it and tests it, including edge cases","Knows typical mistakes and gives an example","Careful with company code and secrets","Takes responsibility for the result"],"I use it for boilerplate, first drafts of tests, unfamiliar APIs and exploring a codebase. I treat the output like a pull request from a fast junior: I read every line, run it, and check security, null handling and the SQL it generates. It's been wrong for me, for example by filtering in memory after loading a whole table. I don't paste in secrets or customer data, and once I commit it, it's mine. (Use your own example.)",["Tell me about a time it misled you.","What wouldn't you use it for?"]);
Say("des24","ai",2,"I'm handing you a pull request that was mostly written by AI. What do you look for?",["Does it solve the right problem?","Security: injection, ownership checks, secrets","Data: N+1, filtering in memory, missing paging","Async: blocking calls and cancellation","Errors that are swallowed","Do the tests prove anything?","Can the author explain it?"],"First, whether it solves the actual problem and is no bigger than it needs to be. Then the usual weak spots: ownership checks, SQL built from strings, queries in loops, blocking calls and empty catch blocks. I check that the APIs and packages exist. I read the tests carefully, because they often only repeat the code. And I'd ask the author to explain it. If they can't, it isn't ready.",["Would you treat it differently from a human's?","How do you keep reviews fast?"]);

/* ================= BEHAVIORAL ================= */
Say("beh1","star",1,"Tell me about yourself.",["Under 90 seconds","What you do now and your main skills","One achievement with a result","Why this role is a good next step","No life story"],"Build your own: \"I'm a developer with about five years of ASP.NET and SQL Server. Right now I work on ... Recently I ... which meant ... I'm looking for ... and this role caught my eye because ...\"",["Why are you leaving?","What are you looking for?"]);
Say("beh2","star",2,"Tell me about the hardest bug you've fixed.",["Sets the scene in a sentence or two","Shows how you narrowed it down","Says what you personally did","Gives the root cause","Says how you stopped it from coming back"],"Shape: what users saw and why it mattered; what you ruled out and how; the moment you found the cause; the fix; and the test or alert you added. Interviewers care most about the middle, so slow down there.",["What would you do faster next time?","Who else was involved?"]);
Say("beh3","star",2,"Tell me about a time you disagreed with a colleague or your lead.",["A real disagreement about work","You listened and understood their reasons","You used facts, a test or a prototype","It was settled respectfully","You supported the decision, even if it wasn't yours"],"Shape: the decision and the two views; what you did to understand theirs; the evidence you brought; what was decided; and how the relationship is now. It's fine if you lost the argument, and it often makes a better story.",["What if they'd refused?","Were you right, looking back?"]);
Say("beh4","star",2,"Tell me about a mistake you made at work.",["A real mistake that had consequences","You owned up quickly","What you did to fix it","What you changed afterward","No blaming"],"Shape: what you did, who it affected, how soon you told someone, how you fixed it, and the check or habit that prevents it now. Avoid fake mistakes such as \"I work too hard\".",["How did your team react?","Has it happened again?"]);
Say("beh5","star",2,"Tell me about a deadline you couldn't meet, or nearly missed.",["Why it was tight","You raised it early","You offered options, such as a smaller scope","What was delivered","What you learned about estimating"],"Shape: what was promised, when you saw it wouldn't fit, who you told and which options you gave them, what shipped, and what you do differently when you estimate now.",["How do you estimate work?","What did you leave out?"]);
Say("beh6","star",2,"Describe something you improved without being asked.",["Noticed a real problem","Checked that it was worth fixing","Got people on board","A measurable result","Kept your normal work going"],"Shape: what kept annoying people, how you knew it was worth the time, what you did, how others started using it, and the result in minutes, errors or money.",["How did you find the time?","What if nobody had used it?"]);
Say("beh7","star",1,"Why do you want to work here, and what pay are you looking for?",["Something specific about the company","How your experience fits","A range based on research, or asks for theirs first","No complaints about your current job"],"Look at the product, the job ad and the stack, then name one thing that's true for you. On pay: \"I'd like to understand the role better first. What range do you have in mind?\" If they press, give a range you'd be happy with at the lower end.",["Are you interviewing elsewhere?","When could you start?"]);
Say("beh8","star",2,"Tell me about a time you had to learn something quickly.",["What you needed and why","How you learned: docs, a small project, people","How you checked your understanding","What you delivered","How long it took"],"Shape: the gap, the deadline, your plan for learning, the first small thing you built, how you checked it was right, and what you shipped.",["How do you keep up to date?","What are you learning now?"]);
Say("beh9","star",1,"Do you have any questions for us?",["Has at least two questions ready","Asks about the work or the team","Asks how code gets to production","Asks what success looks like","Doesn't lead with pay or time off"],"Good ones: \"What would you want me to have done after 90 days?\", \"How does a change get from a pull request to production?\", \"What's the hardest part of this codebase?\", \"How does the team use AI tools?\"",["Anything else?","What concerns do you have?"]);

/* ================= CODING: SQL ================= */
const SCHEMA=`CREATE TABLE Customers (Id INTEGER PRIMARY KEY, Name TEXT, Email TEXT, City TEXT);
CREATE TABLE Orders (Id INTEGER PRIMARY KEY, CustomerId INTEGER, OrderDate TEXT, Total INTEGER);
CREATE TABLE Employees (Id INTEGER PRIMARY KEY, Name TEXT, Dept TEXT, Salary INTEGER, ManagerId INTEGER);`;
const SEED=`INSERT INTO Customers VALUES (1,'Ana','ana@mail.com','Austin'),(2,'Ben','ben@mail.com','Boston'),(3,'Cleo','ana@mail.com','Austin'),(4,'Dan','dan@mail.com','Denver'),(5,'Eve',NULL,'Boston');
INSERT INTO Orders VALUES (1,1,'2026-01-05',120),(2,2,'2026-01-09',80),(3,1,'2026-02-11',45),(4,4,'2026-02-20',300),(5,2,'2026-03-02',60),(6,1,'2026-03-15',200),(7,4,'2026-03-28',75);
INSERT INTO Employees VALUES (1,'Mia','IT',120000,NULL),(2,'Noah','IT',95000,1),(3,'Olga','IT',125000,1),(4,'Pete','Sales',70000,1),(5,'Quinn','Sales',90000,4),(6,'Ravi','Sales',90000,4),(7,'Sue','HR',65000,1);`;
/* extra rows for a hidden second check, so fixed answers don't pass */
const SEED2=`INSERT INTO Customers VALUES (6,'Finn','ben@mail.com','Denver'),(7,'Gia',NULL,'Austin'),(8,'Hugo','hugo@mail.com','Austin');
INSERT INTO Orders VALUES (8,6,'2026-04-01',500),(9,8,'2026-01-20',500),(10,8,'2026-04-02',10);
INSERT INTO Employees VALUES (8,'Tom','HR',130000,7),(9,'Uma','IT',130000,1),(10,'Vic','Ops',50000,2);`;
const XQ=(id,d,n,ask,hint,sol,note,ordered)=>X.push({id,kind:"sql",d,n,ask,hint,sol,note,ordered:!!ordered});
XQ("xq1",1,"Customers with no orders","Return the `Name` of every customer who has never placed an order.","LEFT JOIN and look for NULL, or use NOT EXISTS.",`SELECT c.Name
FROM Customers c
WHERE NOT EXISTS (
  SELECT 1 FROM Orders o WHERE o.CustomerId = c.Id);`,"NOT EXISTS is safer than NOT IN, which returns nothing if the list contains a NULL.");
XQ("xq2",1,"Total per customer","Return `Name` and the total they've spent, for every customer. Show 0 for customers with no orders.","LEFT JOIN, GROUP BY, and turn NULL into 0 with COALESCE or ISNULL.",`SELECT c.Name, COALESCE(SUM(o.Total), 0) AS Spent
FROM Customers c
LEFT JOIN Orders o ON o.CustomerId = c.Id
GROUP BY c.Id, c.Name;`,"Group by the ID as well as the name, because two customers can share a name.");
XQ("xq3",2,"Second-highest salary","Return the second-highest different `Salary` in the company, as one value.","Use DENSE_RANK, or the MAX of everything below the MAX.",`SELECT MAX(Salary) AS Salary
FROM Employees
WHERE Salary < (SELECT MAX(Salary) FROM Employees);`,"A classic. Ask about ties, and be ready for \"now the Nth highest\", where DENSE_RANK is the better tool.");
XQ("xq4",2,"Top earner in each department","Return `Dept`, `Name` and `Salary` for the highest-paid person in each department. Include ties.","Rank within each department, then keep rank 1. Which ranking function keeps ties?",`WITH r AS (
  SELECT Dept, Name, Salary,
    RANK() OVER (PARTITION BY Dept ORDER BY Salary DESC) AS rk
  FROM Employees)
SELECT Dept, Name, Salary FROM r WHERE rk = 1;`,"ROW_NUMBER would silently drop one of two people tied for first.");
XQ("xq5",1,"Duplicate emails","Return each `Email` used by more than one customer, and how many customers use it. Ignore missing emails.","GROUP BY and HAVING. What does grouping do with NULL?",`SELECT Email, COUNT(*) AS Uses
FROM Customers
WHERE Email IS NOT NULL
GROUP BY Email
HAVING COUNT(*) > 1;`,"GROUP BY puts all NULLs in one group, so without the filter missing emails would look like duplicates.");
XQ("xq6",2,"Paid more than their manager","Return the `Name` of every employee who earns more than their manager.","Join Employees to itself, using two aliases.",`SELECT e.Name
FROM Employees e
JOIN Employees m ON m.Id = e.ManagerId
WHERE e.Salary > m.Salary;`,"A self-join. The inner join leaves out people without a manager, which is right here.");
XQ("xq7",2,"Running total","Return `OrderDate`, `Total` and a running total, ordered by date.","SUM with OVER and an ORDER BY inside it.",`SELECT OrderDate, Total,
  SUM(Total) OVER (ORDER BY OrderDate, Id
    ROWS UNBOUNDED PRECEDING) AS Running
FROM Orders
ORDER BY OrderDate, Id;`,"Without ROWS, the default RANGE frame adds up rows that share a date together.",true);
XQ("xq8",2,"Latest order per customer","Return `CustomerId`, `OrderDate` and `Total` of each customer's most recent order.","ROW_NUMBER partitioned by customer, newest first.",`WITH r AS (
  SELECT CustomerId, OrderDate, Total,
    ROW_NUMBER() OVER (
      PARTITION BY CustomerId ORDER BY OrderDate DESC, Id DESC) AS rn
  FROM Orders)
SELECT CustomerId, OrderDate, Total FROM r WHERE rn = 1;`,"Learn this one by heart. It answers a whole family of interview questions.");
XQ("xq9",2,"Counting with a condition","For each `Dept`, return the number of employees and how many of them earn at least 90000.","Put a CASE inside SUM.",`SELECT Dept, COUNT(*) AS Staff,
  SUM(CASE WHEN Salary >= 90000 THEN 1 ELSE 0 END) AS WellPaid
FROM Employees
GROUP BY Dept;`,"Conditional counting reads the table once, not once for each condition.");
XQ("xq10",2,"Second page of results","Orders are listed by `Total`, highest first, then by `Id`. With 3 per page, return the `Id` and `Total` for page 2.","OFFSET and FETCH. How many rows do you skip?",`SELECT Id, Total
FROM Orders
ORDER BY Total DESC, Id
OFFSET 3 ROWS FETCH NEXT 3 ROWS ONLY;`,"Always add a unique column to the sort, or rows can repeat or go missing between pages.",true);

/* ================= CODING: JAVASCRIPT ================= */
const XJ=(id,d,n,ask,start,tests,hint,sol,note)=>X.push({id,kind:"js",d,n,ask,start,tests,hint,sol,note});
XJ("xj1",1,"Two numbers that add up","Return the indexes of the two numbers that add up to `target`, smallest index first. Return `null` if there are none.",`function twoSum(nums, target) {

}`,[["twoSum([2,7,11,15], 9)",[0,1]],["twoSum([3,2,4], 6)",[1,2]],["twoSum([3,3], 6)",[0,1]],["twoSum([1,2], 10)",null]],"Remember each number's index in a Map, and look up what's missing.",`function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return null;
}`,"One pass, so O(n) time and O(n) memory. Mention the O(n²) double loop first, then improve on it.");
XJ("xj2",1,"Balanced brackets","Return `true` if every `(`, `[` and `{` is closed in the right order. Ignore other characters.",`function isBalanced(text) {

}`,[["isBalanced('(a[b]{c})')",true],["isBalanced('(]')",false],["isBalanced('([)]')",false],["isBalanced('((')",false],["isBalanced(')')",false],["isBalanced('')",true]],"Push opening brackets onto a stack, and compare when one closes.",`function isBalanced(text) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = [];
  for (const ch of text) {
    if ("([{".includes(ch)) stack.push(ch);
    else if (pairs[ch] && stack.pop() !== pairs[ch]) return false;
  }
  return stack.length === 0;
}`,"The case people forget is the last line: leftovers on the stack mean it's not balanced.");
XJ("xj3",1,"Group by a property","Return an object that groups the items by the value of `key`.",`function groupBy(items, key) {

}`,[["groupBy([{c:'a',n:1},{c:'b',n:2},{c:'a',n:3}], 'c')",{a:[{c:"a",n:1},{c:"a",n:3}],b:[{c:"b",n:2}]}],["groupBy([], 'c')",{}]],"Start with an empty object, and create the array the first time you see a value.",`function groupBy(items, key) {
  const groups = {};
  for (const item of items) {
    (groups[item[key]] ??= []).push(item);
  }
  return groups;
}`,"It's LINQ's GroupBy. Newer browsers have Object.groupBy built in.");
XJ("xj4",2,"Debounce","Return a function that waits until `ms` milliseconds have passed without a call, then calls `fn` once with the latest arguments.",`function debounce(fn, ms) {

}`,[["(async()=>{let n=0;const f=debounce(()=>n++,30);f();f();f();await new Promise(r=>setTimeout(r,90));return n})()",1],["(async()=>{let v;const f=debounce(x=>v=x,30);f(1);f(2);await new Promise(r=>setTimeout(r,90));return v})()",2],["(async()=>{let n=0;const f=debounce(()=>n++,40);f();return n})()",0]],"Keep the timer in the outer function, and clear it on each call.",`function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}`,"A favorite question because it tests closures, timers and arguments in six lines.");
XJ("xj5",2,"Flatten a nested array","Turn an array nested to any depth into a flat one, without using `flat()`.",`function flatten(items) {

}`,[["flatten([1,[2,[3,[4]]],5])",[1,2,3,4,5]],["flatten([])",[]],["flatten([[],[[]],1])",[1]]],"Is the item an array? Then flatten that too.",`function flatten(items) {
  const out = [];
  for (const x of items) {
    if (Array.isArray(x)) out.push(...flatten(x));
    else out.push(x);
  }
  return out;
}`,"If they ask about very deep nesting, mention replacing the recursion with your own stack.");
XJ("xj6",2,"Most common word","Return the word that appears most often. Ignore case and punctuation. If there's a tie, return the one that comes first.",`function topWord(text) {

}`,[["topWord('The cat and the dog')","the"],["topWord('Yes, yes. No!')","yes"],["topWord('b a a b')","b"],["topWord('one')","one"]],"Lowercase it, pick out the words with a regular expression, then count them in a Map.",`function topWord(text) {
  const counts = new Map();
  for (const w of text.toLowerCase().match(/[a-z']+/g) ?? []) {
    counts.set(w, (counts.get(w) ?? 0) + 1);
  }
  let best = "", most = 0;
  for (const [w, n] of counts) {
    if (n > most) { best = w; most = n; }
  }
  return best;
}`,"A Map keeps insertion order, so using > and not >= gives you the first word in a tie.");
XJ("xj7",3,"Retry a failing call","Call the async function `fn` up to `times` times. Return the first success. If every attempt fails, throw the last error.",`async function retry(fn, times) {

}`,[["(async()=>{let n=0;return await retry(async()=>{n++;if(n<3)throw new Error('x');return n},5)})()",3],["(async()=>{let n=0;try{await retry(async()=>{n++;throw new Error('e'+n)},3)}catch(e){return e.message+' '+n}})()","e3 3"],["(async()=>{let n=0;await retry(async()=>{n++},4);return n})()",1]],"A loop with try and catch. Do you need `return await` or just `return` inside the try?",`async function retry(fn, times) {
  let last;
  for (let i = 0; i < times; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
    }
  }
  throw last;
}`,"Without await inside the try, the rejection escapes your catch. In real code, add a growing delay between attempts.");
XJ("xj8",2,"Longest run without repeats","Return the length of the longest part of `text` that has no repeated characters.",`function longestUnique(text) {

}`,[["longestUnique('abcabcbb')",3],["longestUnique('bbbb')",1],["longestUnique('pwwkew')",3],["longestUnique('')",0],["longestUnique('abba')",2]],"Use a sliding window. When a character repeats, move the start past its last position, but never backward.",`function longestUnique(text) {
  const last = new Map();
  let start = 0, best = 0;
  for (let i = 0; i < text.length; i++) {
    if (last.has(text[i])) start = Math.max(start, last.get(text[i]) + 1);
    last.set(text[i], i);
    best = Math.max(best, i - start + 1);
  }
  return best;
}`,"The Math.max is the catch. 'abba' breaks solutions that let the window move backward.");
